
const mongoose = require('mongoose');

const PharmacyApplication = require('../models/PharmacyApplication');
const User = require('../models/User');

const {
  getPrivateFileUrl
} = require('../services/fileStorageService');

const {
  sendPharmacyApprovalEmail,
  sendPharmacyRejectionEmail
} = require('../services/emailService');

// Calculate application response deadline.
// Existing applications without responseDeadline use createdAt + 24 hours.
const getApplicationDeadline = (application) => {
  if (application.responseDeadline) {
    return application.responseDeadline;
  }

  return new Date(
    new Date(application.createdAt).getTime() + 24 * 60 * 60 * 1000
  );
};

// Get response deadline information
const getDeadlineInfo = (application) => {
  const deadline = getApplicationDeadline(application);
  const now = new Date();

  const isActive = ['pending', 'under_review'].includes(
    application.status
  );

  const remainingTime = deadline.getTime() - now.getTime();

  return {
    responseDeadline: deadline,
    isOverdue: isActive && remainingTime < 0,
    remainingTimeMs: isActive
      ? Math.max(remainingTime, 0)
      : null
  };
};

// Get all pending pharmacy applications
exports.getPendingApplications = async (req, res) => {
  try {
    const applications = await PharmacyApplication.find({
      status: 'pending'
    })
      .select(
        'pharmacyName ownerName email phone address registrationNumber documents status createdAt responseDeadline'
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: applications.length,
      message: 'Pending pharmacy applications retrieved successfully',
      data: applications.map((application) => ({
        id: application._id,
        pharmacyName: application.pharmacyName,
        ownerName: application.ownerName,
        email: application.email,
        phone: application.phone,
        address: application.address,
        registrationNumber: application.registrationNumber,
        documents: application.documents.map((document) => ({
          documentType: document.documentType,
          originalName: document.originalName,
          mimeType: document.mimeType,
          size: document.size
        })),
        status: application.status,
        submittedAt: application.createdAt,
        ...getDeadlineInfo(application)
      }))
    });

  } catch (error) {
    console.error('Get pending applications error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve pending pharmacy applications'
    });
  }
};


// Approve pharmacy application
exports.approvePharmacy = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { applicationId } = req.params;

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pharmacy application ID'
      });
    }

    let result = null;
    let responseTime = null;
    let responseDeadline = null;
    let pharmacyDetails = null;

    await session.withTransaction(async () => {
      const application = await PharmacyApplication.findById(
        applicationId
      ).session(session);

      if (!application) {
        result = 'not_found';
        return;
      }

      if (!['pending', 'under_review'].includes(application.status)) {
        result = 'already_reviewed';
        return;
      }

      const userUpdate = await User.updateOne(
        {
          _id: application.user,
          role: 'pharmacy',
          status: 'pending'
        },
        {
          $set: { status: 'active' }
        },
        { session }
      );

      if (userUpdate.matchedCount !== 1) {
        result = 'user_not_pending';
        return;
      }

      const reviewedAt = new Date();

      application.status = 'approved';
      application.rejectionReason = null;
      application.reviewedBy = req.user.id;
      application.reviewedAt = reviewedAt;

      await application.save({ session });

      responseTime = reviewedAt;
      responseDeadline = getApplicationDeadline(application);

      pharmacyDetails = {
        to: application.email,
        ownerName: application.ownerName,
        pharmacyName: application.pharmacyName
      };

      result = 'approved';
    });

    if (result === 'not_found') {
      return res.status(404).json({
        success: false,
        message: 'Pharmacy application not found'
      });
    }

    if (result === 'already_reviewed' || result === 'user_not_pending') {
      return res.status(409).json({
        success: false,
        message: 'This pharmacy application cannot be approved because it has already been reviewed or its account is not pending'
      });
    }

    // Send approval email after successful database transaction
    try {
      await sendPharmacyApprovalEmail(pharmacyDetails);
    } catch (emailError) {
      console.error(
        'Pharmacy approval email failed:',
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Pharmacy application approved successfully',
      data: {
        applicationId,
        applicationStatus: 'approved',
        accountStatus: 'active',
        reviewedAt: responseTime,
        responseDeadline,
        responseWithinDeadline:
          responseTime.getTime() <= responseDeadline.getTime()
      }
    });

  } catch (error) {
    console.error('Approve pharmacy error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to approve pharmacy application'
    });

  } finally {
    await session.endSession();
  }
};


// Reject pharmacy application
exports.rejectPharmacy = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { applicationId } = req.params;
    const { rejectionReason } = req.body;

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pharmacy application ID'
      });
    }

    if (
      typeof rejectionReason !== 'string' ||
      !rejectionReason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    if (rejectionReason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason cannot exceed 500 characters'
      });
    }

    let result = null;
    let responseTime = null;
    let responseDeadline = null;
    let pharmacyDetails = null;

    await session.withTransaction(async () => {
      const application = await PharmacyApplication.findById(
        applicationId
      ).session(session);

      if (!application) {
        result = 'not_found';
        return;
      }

      if (!['pending', 'under_review'].includes(application.status)) {
        result = 'already_reviewed';
        return;
      }

      const userUpdate = await User.updateOne(
        {
          _id: application.user,
          role: 'pharmacy',
          status: 'pending'
        },
        {
          $set: { status: 'rejected' }
        },
        { session }
      );

      if (userUpdate.matchedCount !== 1) {
        result = 'user_not_pending';
        return;
      }

      const reviewedAt = new Date();

      application.status = 'rejected';
      application.rejectionReason = rejectionReason.trim();
      application.reviewedBy = req.user.id;
      application.reviewedAt = reviewedAt;

      await application.save({ session });

      responseTime = reviewedAt;
      responseDeadline = getApplicationDeadline(application);

      pharmacyDetails = {
        to: application.email,
        ownerName: application.ownerName,
        pharmacyName: application.pharmacyName,
        rejectionReason: rejectionReason.trim()
      };

      result = 'rejected';
    });

    if (result === 'not_found') {
      return res.status(404).json({
        success: false,
        message: 'Pharmacy application not found'
      });
    }

    if (result === 'already_reviewed' || result === 'user_not_pending') {
      return res.status(409).json({
        success: false,
        message: 'This pharmacy application cannot be rejected because it has already been reviewed or its account is not pending'
      });
    }

    // Send rejection email after successful database transaction
    try {
      await sendPharmacyRejectionEmail(pharmacyDetails);
    } catch (emailError) {
      console.error(
        'Pharmacy rejection email failed:',
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Pharmacy application rejected successfully',
      data: {
        applicationId,
        applicationStatus: 'rejected',
        accountStatus: 'rejected',
        rejectionReason: rejectionReason.trim(),
        reviewedAt: responseTime,
        responseDeadline,
        responseWithinDeadline:
          responseTime.getTime() <= responseDeadline.getTime()
      }
    });

  } catch (error) {
    console.error('Reject pharmacy error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to reject pharmacy application'
    });

  } finally {
    await session.endSession();
  }
};


// Get pharmacy application documents securely
exports.getPharmacyDocuments = async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pharmacy application ID'
      });
    }

    const application = await PharmacyApplication.findById(
      applicationId
    ).select('pharmacyName email documents status');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Pharmacy application not found'
      });
    }

    const documents = await Promise.all(
      application.documents.map(async (document) => ({
        documentType: document.documentType,
        originalName: document.originalName,
        mimeType: document.mimeType,
        size: document.size,
        url: await getPrivateFileUrl(document.storageKey),
        expiresIn: 300
      }))
    );

    return res.status(200).json({
      success: true,
      message: 'Pharmacy documents retrieved successfully',
      data: {
        applicationId: application._id,
        pharmacyName: application.pharmacyName,
        email: application.email,
        status: application.status,
        documents
      }
    });

  } catch (error) {
    console.error('Get pharmacy documents error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve pharmacy documents'
    });
  }
};


// Get all pharmacy applications with status filter and pagination
exports.getAllPharmacyApplications = async (req, res) => {
  try {
    const { status } = req.query;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );

    const skip = (page - 1) * limit;

    const allowedStatuses = [
      'pending',
      'under_review',
      'approved',
      'rejected'
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application status filter'
      });
    }

    const filter = status ? { status } : {};

    const totalApplications = await PharmacyApplication.countDocuments(
      filter
    );

    const applications = await PharmacyApplication.find(filter)
      .select(
        'pharmacyName ownerName email phone address registrationNumber documents status rejectionReason reviewedBy reviewedAt createdAt responseDeadline'
      )
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Pharmacy applications retrieved successfully',
      pagination: {
        currentPage: page,
        limit,
        totalApplications,
        totalPages: Math.ceil(totalApplications / limit)
      },
      data: applications.map((application) => ({
        id: application._id,
        pharmacyName: application.pharmacyName,
        ownerName: application.ownerName,
        email: application.email,
        phone: application.phone,
        address: application.address,
        registrationNumber: application.registrationNumber,
        documents: application.documents.map((document) => ({
          documentType: document.documentType,
          originalName: document.originalName,
          mimeType: document.mimeType,
          size: document.size
        })),
        status: application.status,
        rejectionReason: application.rejectionReason,
        reviewedBy: application.reviewedBy
          ? {
              name: application.reviewedBy.name,
              email: application.reviewedBy.email
            }
          : null,
        reviewedAt: application.reviewedAt,
        submittedAt: application.createdAt,
        ...getDeadlineInfo(application)
      }))
    });

  } catch (error) {
    console.error('Get all pharmacy applications error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve pharmacy applications'
    });
  }
};


// Get admin dashboard statistics
exports.getDashboardStatistics = async (req, res) => {
  try {
    const now = new Date();
    const twentyFourHoursAgo = new Date(
      now.getTime() - 24 * 60 * 60 * 1000
    );

    const [
      totalApplications,
      pendingApplications,
      underReviewApplications,
      approvedApplications,
      rejectedApplications,
      overdueApplications
    ] = await Promise.all([
      PharmacyApplication.countDocuments(),
      PharmacyApplication.countDocuments({ status: 'pending' }),
      PharmacyApplication.countDocuments({ status: 'under_review' }),
      PharmacyApplication.countDocuments({ status: 'approved' }),
      PharmacyApplication.countDocuments({ status: 'rejected' }),

      PharmacyApplication.countDocuments({
        status: { $in: ['pending', 'under_review'] },
        $or: [
          { responseDeadline: { $lt: now } },
          {
            responseDeadline: { $exists: false },
            createdAt: { $lt: twentyFourHoursAgo }
          }
        ]
      })
    ]);

    return res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: {
        totalApplications,
        pendingApplications,
        underReviewApplications,
        approvedApplications,
        rejectedApplications,
        overdueApplications
      }
    });

  } catch (error) {
    console.error('Get dashboard statistics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard statistics'
    });
  }
};


// Mark pharmacy application as under review
exports.markApplicationUnderReview = async (req, res) => {
  try {
    const { applicationId } = req.params;

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pharmacy application ID'
      });
    }

    const application = await PharmacyApplication.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Pharmacy application not found'
      });
    }

    if (application.status !== 'pending') {
      return res.status(409).json({
        success: false,
        message: 'Only pending applications can be marked as under review'
      });
    }

    application.status = 'under_review';

    // This is not the final response.
    // reviewedAt and reviewedBy are set when the application is approved or rejected.

    await application.save();

    return res.status(200).json({
      success: true,
      message: 'Pharmacy application marked as under review successfully',
      data: {
        applicationId: application._id,
        applicationStatus: application.status,
        ...getDeadlineInfo(application)
      }
    });

  } catch (error) {
    console.error('Mark application under review error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update pharmacy application status'
    });
  }
};

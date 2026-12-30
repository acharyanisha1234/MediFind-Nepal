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

// Escape user input before using it in a regular expression.
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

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

// Get response deadline information.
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

// Build safe pagination values.
const getPagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit, 10) || 10, 1),
    50
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
};

// Get all pending pharmacy applications.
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

// Approve pharmacy application.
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
        message:
          'This pharmacy application cannot be approved because it has already been reviewed or its account is not pending'
      });
    }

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

// Reject pharmacy application.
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
        message:
          'This pharmacy application cannot be rejected because it has already been reviewed or its account is not pending'
      });
    }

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

// Get pharmacy application documents securely.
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

// Get all pharmacy applications with status filter and pagination.
exports.getAllPharmacyApplications = async (req, res) => {
  try {
    const { status } = req.query;
    const { page, limit, skip } = getPagination(req.query);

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

// Get patients with search, status filter and pagination.
// Patient records do not include password or health-related information.
exports.getAllPatients = async (req, res) => {
  try {
    const { search, status } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const allowedStatuses = ['active', 'suspended'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient account status filter'
      });
    }

    const filter = {
      role: 'patient'
    };

    if (status) {
      filter.status = status;
    }

    if (typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        'i'
      );

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    const [totalPatients, patients] = await Promise.all([
      User.countDocuments(filter),

      User.find(filter)
        .select('name email phone role status isEmailVerified createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      message: 'Patients retrieved successfully',
      pagination: {
        currentPage: page,
        limit,
        totalPatients,
        totalPages: Math.ceil(totalPatients / limit)
      },
      data: patients.map((patient) => ({
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        status: patient.status,
        isEmailVerified: patient.isEmailVerified,
        registeredAt: patient.createdAt
      }))
    });
  } catch (error) {
    console.error('Get all patients error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve patients'
    });
  }
};

// Suspend or reactivate a patient account.
// Patient accounts do not have an approval or rejection workflow.
exports.updatePatientStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient ID'
      });
    }

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Patient status must be active or suspended'
      });
    }

    const patient = await User.findOne({
      _id: userId,
      role: 'patient'
    }).select('name email status tokenVersion');

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient account not found'
      });
    }

    if (patient.status === 'pending' || patient.status === 'rejected') {
      return res.status(409).json({
        success: false,
        message: 'This patient account cannot be updated using this action'
      });
    }

    if (patient.status === status) {
      return res.status(200).json({
        success: true,
        message: `Patient account is already ${status}`,
        data: {
          userId: patient._id,
          status: patient.status
        }
      });
    }

    patient.status = status;
    patient.tokenVersion += 1;

    await patient.save();

    return res.status(200).json({
      success: true,
      message:
        status === 'suspended'
          ? 'Patient account suspended successfully'
          : 'Patient account reactivated successfully',
      data: {
        userId: patient._id,
        name: patient.name,
        email: patient.email,
        status: patient.status
      }
    });
  } catch (error) {
    console.error('Update patient status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update patient account status'
    });
  }
};

// Get approved pharmacy accounts with search, status filter and pagination.
// Pharmacy application details are read from PharmacyApplication.
exports.getRegisteredPharmacies = async (req, res) => {
  try {
    const { search, status } = req.query;
    const { page, limit, skip } = getPagination(req.query);

    const allowedStatuses = ['active', 'suspended'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pharmacy account status filter'
      });
    }

    const applicationFilter = {
      status: 'approved'
    };

    const userFilter = {
      role: 'pharmacy'
    };

    if (status) {
      userFilter.status = status;
    }

    if (typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        'i'
      );

      const matchingApplications = await PharmacyApplication.find({
        status: 'approved',
        $or: [
          { pharmacyName: searchRegex },
          { ownerName: searchRegex },
          { address: searchRegex },
          { registrationNumber: searchRegex },
          { email: searchRegex },
          { phone: searchRegex }
        ]
      }).select('user').lean();

      const matchingApplicationUserIds = matchingApplications.map(
        (application) => application.user
      );

      userFilter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
        { _id: { $in: matchingApplicationUserIds } }
      ];
    }

    const approvedApplications = await PharmacyApplication.find(
      applicationFilter
    )
      .select('user')
      .lean();

    const approvedUserIds = approvedApplications.map(
      (application) => application.user
    );

    userFilter._id = {
      $in: approvedUserIds
    };

    const [totalPharmacies, pharmacies] = await Promise.all([
      User.countDocuments(userFilter),

      User.find(userFilter)
        .select('name email phone status isEmailVerified createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
    ]);

    const pharmacyUserIds = pharmacies.map(
      (pharmacy) => pharmacy._id
    );

    const applications = await PharmacyApplication.find({
      status: 'approved',
      user: { $in: pharmacyUserIds }
    })
      .select(
        'user pharmacyName ownerName email phone address registrationNumber status reviewedAt createdAt'
      )
      .lean();

    const applicationMap = new Map(
      applications.map((application) => [
        String(application.user),
        application
      ])
    );

    return res.status(200).json({
      success: true,
      message: 'Registered pharmacies retrieved successfully',
      pagination: {
        currentPage: page,
        limit,
        totalPharmacies,
        totalPages: Math.ceil(totalPharmacies / limit)
      },
      data: pharmacies.map((pharmacy) => {
        const application = applicationMap.get(
          String(pharmacy._id)
        );

        return {
          id: pharmacy._id,
          name: pharmacy.name,
          email: pharmacy.email,
          phone: pharmacy.phone,
          status: pharmacy.status,
          isEmailVerified: pharmacy.isEmailVerified,
          registeredAt: pharmacy.createdAt,
          application: application
            ? {
                id: application._id,
                pharmacyName: application.pharmacyName,
                ownerName: application.ownerName,
                address: application.address,
                registrationNumber: application.registrationNumber,
                applicationStatus: application.status,
                approvedAt: application.reviewedAt,
                submittedAt: application.createdAt
              }
            : null
        };
      })
    });
  } catch (error) {
    console.error('Get registered pharmacies error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve registered pharmacies'
    });
  }
};

// Suspend or reactivate an approved pharmacy account.
// The application must remain approved for either action.
exports.updatePharmacyAccountStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pharmacy account ID'
      });
    }

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Pharmacy account status must be active or suspended'
      });
    }

    const pharmacy = await User.findOne({
      _id: userId,
      role: 'pharmacy'
    }).select('name email status tokenVersion');

    if (!pharmacy) {
      return res.status(404).json({
        success: false,
        message: 'Pharmacy account not found'
      });
    }

    const application = await PharmacyApplication.findOne({
      user: pharmacy._id,
      status: 'approved'
    }).select('_id pharmacyName status');

    if (!application) {
      return res.status(409).json({
        success: false,
        message:
          'Only pharmacies with an approved application can be managed here'
      });
    }

    if (pharmacy.status === 'pending' || pharmacy.status === 'rejected') {
      return res.status(409).json({
        success: false,
        message:
          'Pending or rejected pharmacy accounts cannot be updated using this action'
      });
    }

    if (pharmacy.status === status) {
      return res.status(200).json({
        success: true,
        message: `Pharmacy account is already ${status}`,
        data: {
          userId: pharmacy._id,
          status: pharmacy.status,
          applicationStatus: application.status
        }
      });
    }

    pharmacy.status = status;
    pharmacy.tokenVersion += 1;

    await pharmacy.save();

    return res.status(200).json({
      success: true,
      message:
        status === 'suspended'
          ? 'Pharmacy account suspended successfully'
          : 'Pharmacy account reactivated successfully',
      data: {
        userId: pharmacy._id,
        name: pharmacy.name,
        email: pharmacy.email,
        status: pharmacy.status,
        applicationStatus: application.status
      }
    });
  } catch (error) {
    console.error('Update pharmacy account status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update pharmacy account status'
    });
  }
};

// Get admin dashboard statistics.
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
      overdueApplications,
      totalPatients,
      activePatients,
      suspendedPatients,
      totalPharmacies,
      activePharmacies,
      suspendedPharmacies
    ] = await Promise.all([
      PharmacyApplication.countDocuments(),

      PharmacyApplication.countDocuments({
        status: 'pending'
      }),

      PharmacyApplication.countDocuments({
        status: 'under_review'
      }),

      PharmacyApplication.countDocuments({
        status: 'approved'
      }),

      PharmacyApplication.countDocuments({
        status: 'rejected'
      }),

      PharmacyApplication.countDocuments({
        status: { $in: ['pending', 'under_review'] },
        $or: [
          { responseDeadline: { $lt: now } },
          {
            responseDeadline: { $exists: false },
            createdAt: { $lt: twentyFourHoursAgo }
          }
        ]
      }),

      User.countDocuments({
        role: 'patient'
      }),

      User.countDocuments({
        role: 'patient',
        status: 'active'
      }),

      User.countDocuments({
        role: 'patient',
        status: 'suspended'
      }),

      User.countDocuments({
        role: 'pharmacy'
      }),

      User.countDocuments({
        role: 'pharmacy',
        status: 'active'
      }),

      User.countDocuments({
        role: 'pharmacy',
        status: 'suspended'
      })
    ]);

    return res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: {
        totalPatients,
        activePatients,
        suspendedPatients,
        totalPharmacies,
        activePharmacies,
        suspendedPharmacies,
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

// Mark pharmacy application as under review.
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
        message:
          'Only pending applications can be marked as under review'
      });
    }

    application.status = 'under_review';

    // reviewedAt and reviewedBy are set only when the application
    // is finally approved or rejected.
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
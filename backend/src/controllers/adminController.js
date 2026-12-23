const PharmacyApplication = require('../models/PharmacyApplication');

// Get all pending pharmacy applications
exports.getPendingApplications = async (req, res) => {
  try {
    const applications = await PharmacyApplication.find({
      status: 'pending'
    })
      .select(
        'pharmacyName ownerName email phone address registrationNumber documents status createdAt'
      )
      .sort({ createdAt: -1 });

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
        submittedAt: application.createdAt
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
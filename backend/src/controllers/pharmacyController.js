
const bcrypt = require('bcrypt');

const User = require('../models/User');
const PharmacyApplication = require('../models/PharmacyApplication');

// Register a new pharmacy
exports.registerPharmacy = async (req, res) => {
  try {
    const {
      pharmacyName,
      ownerName,
      email,
      phone,
      address,
      registrationNumber,
      password,
      confirmPassword
    } = req.body;

    // Validate required fields
    if (
      !pharmacyName ||
      !ownerName ||
      !email ||
      !phone ||
      !address ||
      !registrationNumber ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required pharmacy details.'
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    // Validate email
    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    // Validate required documents
    const pharmacyLicense = req.files?.pharmacyLicense?.[0];
    const pharmacistCertificate =
      req.files?.pharmacistCertificate?.[0];

    if (!pharmacyLicense || !pharmacistCertificate) {
      return res.status(400).json({
        success: false,
        message: 'Pharmacy licence and pharmacist certificate are required.'
      });
    }

    return res.status(501).json({
      success: false,
      message: 'Pharmacy registration is not fully implemented yet.'
    });

  } catch (error) {
    console.error('Pharmacy registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to submit pharmacy registration.'
    });
  }
};

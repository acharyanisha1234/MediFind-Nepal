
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

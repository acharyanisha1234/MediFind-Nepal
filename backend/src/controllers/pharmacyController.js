
const bcrypt = require('bcrypt');

const User = require('../models/User');
const PharmacyApplication = require('../models/PharmacyApplication');

const {
  uploadFile,
  deleteFile
} = require('../services/fileStorageService');

const {
  sendPharmacyApplicationReceived,
  sendAdminNewApplicationNotification
} = require('../services/emailService');

const ADMIN_EMAIL = 'admin@gmail.com';

// Register a new pharmacy
exports.registerPharmacy = async (req, res) => {
  let createdUser = null;
  let createdApplication = null;

  const uploadedFiles = [];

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

    // Normalize and validate email
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    // Required documents
    const pharmacyLicense = req.files?.pharmacyLicense?.[0];
    const pharmacistCertificate =
      req.files?.pharmacistCertificate?.[0];

    const ownerIdentity = req.files?.ownerIdentity?.[0];

    if (!pharmacyLicense || !pharmacistCertificate) {
      return res.status(400).json({
        success: false,
        message: 'Pharmacy licence and pharmacist certificate are required.'
      });
    }

    // Check existing email
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Check existing registration number
    const normalizedRegistrationNumber =
      registrationNumber.trim();

    const existingApplication = await PharmacyApplication.findOne({
      registrationNumber: normalizedRegistrationNumber
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'This pharmacy registration number is already submitted.'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create pharmacy user
    createdUser = await User.create({
      name: ownerName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: 'pharmacy',
      status: 'pending'
    });

    // Create pharmacy application
    createdApplication = await PharmacyApplication.create({
      user: createdUser._id,
      pharmacyName: pharmacyName.trim(),
      ownerName: ownerName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      address: address.trim(),
      registrationNumber: normalizedRegistrationNumber,
      documents: [],
      status: 'pending'
    });

    // Prepare documents
    const documentsToUpload = [
      {
        file: pharmacyLicense,
        documentType: 'pharmacy_license'
      },
      {
        file: pharmacistCertificate,
        documentType: 'pharmacist_certificate'
      }
    ];

    if (ownerIdentity) {
      documentsToUpload.push({
        file: ownerIdentity,
        documentType: 'owner_identity'
      });
    }

    // Upload documents to AWS S3
    for (const document of documentsToUpload) {
      const uploadedDocument = await uploadFile(
        document.file,
        createdApplication._id,
        document.documentType
      );

      uploadedFiles.push(uploadedDocument.storageKey);

      createdApplication.documents.push({
        documentType: document.documentType,
        ...uploadedDocument
      });
    }

    // Save document metadata
    await createdApplication.save();

    // Send email notifications
    const responseDeadline =
      createdApplication.responseDeadline;

    try {
      console.log('Starting pharmacy registration email notifications...');

      // Find admin accounts
      const admins = await User.find({
        role: 'admin',
        status: 'active'
      })
        .select('email')
        .lean();

      // Use configured admin email and database admin emails
      const adminRecipients = [
        ADMIN_EMAIL,
        ...admins.map((admin) => admin.email)
      ]
        .filter(Boolean)
        .map((adminEmail) => adminEmail.trim().toLowerCase());

      // Remove duplicate email addresses
      const uniqueAdminRecipients = [
        ...new Set(adminRecipients)
      ];

      console.log('Admin accounts found:', admins.length);
      console.log(
        'Admin notification recipients:',
        uniqueAdminRecipients
      );

      // Send pharmacy confirmation email
      try {
        await sendPharmacyApplicationReceived({
          to: normalizedEmail,
          ownerName: createdApplication.ownerName,
          pharmacyName: createdApplication.pharmacyName,
          applicationId: createdApplication._id.toString(),
          responseDeadline
        });

        console.log(
          `Pharmacy confirmation email sent to ${normalizedEmail}`
        );
      } catch (emailError) {
        console.error(
          'Pharmacy confirmation email failed:',
          emailError.message
        );
      }

      // Send admin notification emails
      for (const adminEmail of uniqueAdminRecipients) {
        try {
          await sendAdminNewApplicationNotification({
            to: adminEmail,
            ownerName: createdApplication.ownerName,
            pharmacyName: createdApplication.pharmacyName,
            email: normalizedEmail,
            applicationId: createdApplication._id.toString(),
            responseDeadline
          });

          console.log(
            `Admin notification email sent to ${adminEmail}`
          );
        } catch (emailError) {
          console.error(
            `Admin notification email failed for ${adminEmail}:`,
            emailError.message
          );
        }
      }

      console.log('Pharmacy email notification process completed.');

    } catch (emailError) {
      console.error(
        'Pharmacy registration email process failed:',
        emailError
      );
    }

    // Registration successful
    return res.status(201).json({
      success: true,
      message:
        'Pharmacy registration submitted successfully. Our admin team aims to provide a response within 24 hours.',
      data: {
        applicationId: createdApplication._id,
        pharmacyName: createdApplication.pharmacyName,
        email: createdApplication.email,
        status: createdApplication.status,
        submittedAt: createdApplication.createdAt,
        responseDeadline: createdApplication.responseDeadline
      }
    });

  } catch (error) {
    console.error('Pharmacy registration error:', error);

    // Delete uploaded S3 files if registration fails
    for (const storageKey of uploadedFiles) {
      try {
        await deleteFile(storageKey);
      } catch (cleanupError) {
        console.error(
          'S3 document cleanup failed:',
          cleanupError.message
        );
      }
    }

    // Delete incomplete database records
    try {
      if (createdApplication) {
        await PharmacyApplication.findByIdAndDelete(
          createdApplication._id
        );
      }

      if (createdUser) {
        await User.findByIdAndDelete(
          createdUser._id
        );
      }
    } catch (cleanupError) {
      console.error(
        'Registration database cleanup failed:',
        cleanupError.message
      );
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          'This email or registration information is already in use.'
      });
    }

    return res.status(500).json({
      success: false,
      message:
        'Unable to submit pharmacy registration. Please try again.'
    });
  }
};

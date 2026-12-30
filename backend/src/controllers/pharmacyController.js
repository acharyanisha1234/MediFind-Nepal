const bcrypt = require('bcrypt');
const crypto = require('crypto');

const User = require('../models/User');
const PharmacyApplication = require('../models/PharmacyApplication');
const OtpVerification = require('../models/OtpVerification');

const {
  uploadFile,
  deleteFile
} = require('../services/fileStorageService');

const {
  sendPharmacyApplicationReceived,
  sendAdminNewApplicationNotification
} = require('../services/emailService');

const ADMIN_EMAIL = 'admin@gmail.com';

// NORMALIZE PERSON NAME
const normalizePersonName = (name) => {
  return name
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
};

// VALIDATE OWNER NAME
const isValidPersonName = (name) => {
  if (typeof name !== 'string') return false;

  const cleanName = normalizePersonName(name);

  if (cleanName.length < 2 || cleanName.length > 60) {
    return false;
  }

  const namePattern =
    /^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*\.?$/u;

  if (!namePattern.test(cleanName)) {
    return false;
  }

  const letters = cleanName.match(/\p{L}/gu) || [];

  if (letters.length < 2) {
    return false;
  }

  const compactName = cleanName
    .replace(/[\s.'-]/g, '')
    .toLowerCase();

  if (/^(.)\1{2,}$/u.test(compactName)) {
    return false;
  }

  const blockedNames = [
    'test',
    'testtest',
    'demo',
    'user',
    'admin',
    'abc',
    'abcd',
    'xyz',
    'qwerty',
    'asdf',
    'unknown',
    'sample',
    'none',
    'null'
  ];

  return !blockedNames.includes(compactName);
};

// NORMALIZE NEPAL MOBILE PHONE NUMBER
const normalizePhone = (phone) => {
  if (typeof phone !== 'string' && typeof phone !== 'number') {
    return null;
  }

  const cleaned = String(phone).replace(/[\s-]/g, '');

  let number = cleaned;

  if (number.startsWith('+977')) {
    number = number.slice(4);
  } else if (number.startsWith('977')) {
    number = number.slice(3);
  }

  if (!/^9[6-8]\d{8}$/.test(number)) {
    return null;
  }

  return `+977${number}`;
};


// ==================================================
// REGISTER A NEW PHARMACY
// ==================================================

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
      confirmPassword,
      verificationToken
    } = req.body;

    // Validate required fields.
    if (
      !pharmacyName ||
      !ownerName ||
      !email ||
      !phone ||
      !address ||
      !registrationNumber ||
      !password ||
      !confirmPassword ||
      !verificationToken
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide all required pharmacy details and email verification.'
      });
    }

    // Validate input types.
    if (
      typeof pharmacyName !== 'string' ||
      typeof ownerName !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      typeof confirmPassword !== 'string' ||
      typeof verificationToken !== 'string' ||
      typeof address !== 'string' ||
      typeof registrationNumber !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input format.'
      });
    }

    // Validate password.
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

    // Normalize email.
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    // Validate owner name.
    const normalizedOwnerName = normalizePersonName(ownerName);

    if (!isValidPersonName(normalizedOwnerName)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid owner name using letters only.'
      });
    }

    // Normalize pharmacy details.
    const normalizedPharmacyName = pharmacyName.trim();

    const normalizedRegistrationNumber =
      registrationNumber.trim();

    if (
      normalizedPharmacyName.length < 2 ||
      normalizedPharmacyName.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid pharmacy name.'
      });
    }

    if (
      normalizedRegistrationNumber.length < 2 ||
      normalizedRegistrationNumber.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid pharmacy registration number.'
      });
    }

    if (address.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid pharmacy address.'
      });
    }

    if (verificationToken.length < 32) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email verification token.'
      });
    }

    // Validate and normalize Nepal phone number.
    const normalizedPhone = normalizePhone(phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid Nepal mobile number.'
      });
    }

    // Required documents.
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

    // Check existing email.
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Check existing pharmacy registration number.
    const existingApplication = await PharmacyApplication.findOne({
      registrationNumber: normalizedRegistrationNumber
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'This pharmacy registration number is already submitted.'
      });
    }

    // Check phone number account limit.
    const phoneAccounts = await User.find({
      phone: normalizedPhone
    }).select('name email');

    if (phoneAccounts.length >= 2) {
      return res.status(409).json({
        success: false,
        message: 'This phone number has already been used for two accounts.'
      });
    }

    // The second account must have a different name.
    const duplicatePhoneName = phoneAccounts.some(
      (account) =>
        account.name.trim().toLowerCase() ===
        normalizedOwnerName.toLowerCase()
    );

    if (duplicatePhoneName) {
      return res.status(409).json({
        success: false,
        message:
          'A different name is required when using an existing phone number.'
      });
    }

    // Verify and consume one-time OTP proof.
    const verificationTokenHash = crypto
      .createHash('sha256')
      .update(verificationToken)
      .digest('hex');

    const verifiedOtp = await OtpVerification.findOneAndDelete({
      email: normalizedEmail,
      purpose: 'pharmacy_registration',
      verifiedAt: { $ne: null },
      verificationTokenHash,
      verificationExpiresAt: { $gt: new Date() }
    });

    if (!verifiedOtp) {
      return res.status(403).json({
        success: false,
        message:
          'Email verification is invalid or expired. Please verify your email again.'
      });
    }

    // Hash password.
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create pharmacy user.
    createdUser = await User.create({
      name: normalizedOwnerName,
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      role: 'pharmacy',
      status: 'pending',
      isEmailVerified: true,
      tokenVersion: 0
    });

    // Create pharmacy application.
    createdApplication = await PharmacyApplication.create({
      user: createdUser._id,
      pharmacyName: normalizedPharmacyName,
      ownerName: normalizedOwnerName,
      email: normalizedEmail,
      phone: normalizedPhone,
      address: address.trim(),
      registrationNumber: normalizedRegistrationNumber,
      documents: [],
      status: 'pending'
    });

    // Prepare documents for upload.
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

    // Upload documents to AWS S3.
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

    // Save document metadata.
    await createdApplication.save();

    // Send email notifications.
    const responseDeadline =
      createdApplication.responseDeadline;

    try {
      console.log(
        'Starting pharmacy registration email notifications...'
      );

      const admins = await User.find({
        role: 'admin',
        status: 'active'
      })
        .select('email')
        .lean();

      const adminRecipients = [
        ADMIN_EMAIL,
        ...admins.map((admin) => admin.email)
      ]
        .filter(Boolean)
        .map((adminEmail) => adminEmail.trim().toLowerCase());

      const uniqueAdminRecipients = [
        ...new Set(adminRecipients)
      ];

      // Send pharmacy confirmation email.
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

      // Send admin notification emails.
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

      console.log(
        'Pharmacy email notification process completed.'
      );

    } catch (emailError) {
      console.error(
        'Pharmacy registration email process failed:',
        emailError
      );
    }

    // Registration successful.
    return res.status(201).json({
      success: true,
      message:
        'Pharmacy registration submitted successfully. Your account is pending admin approval.',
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

    // Delete uploaded S3 files if registration fails.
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

    // Delete incomplete database records.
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
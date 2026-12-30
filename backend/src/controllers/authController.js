
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = require('../models/User');
const OtpVerification = require('../models/OtpVerification');
const otpController = require('./otpController');

// CONSTANTS
const PASSWORD_MIN_LENGTH = 8;
const MAX_ACCOUNTS_PER_PHONE = 2;

const VERIFICATION_PURPOSES = {
  PATIENT_REGISTRATION: 'patient_registration',
  FORGOT_PASSWORD: 'forgot_password'
};

// HELPER FUNCTIONS

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion || 0
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      algorithm: 'HS256'
    }
  );
};

const normalizeEmail = (email) => {
  return typeof email === 'string'
    ? email.trim().toLowerCase()
    : '';
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// NORMALIZE PERSON NAME
// Supports English and Nepali letters.

const normalizePersonName = (name) => {
  return name
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
};

// VALIDATE PERSON NAME

const isValidPersonName = (name) => {
  if (typeof name !== 'string') return false;

  const cleanName = normalizePersonName(name);

  if (cleanName.length < 2 || cleanName.length > 60) {
    return false;
  }

  // Allow letters, spaces, apostrophes, hyphens and periods.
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

  // Reject repeated characters.
  if (/^(.)\1{2,}$/u.test(compactName)) {
    return false;
  }

  // Reject common placeholder names.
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

// NORMALIZE NEPAL PHONE NUMBER

// Accepted formats:
// 98XXXXXXXX
// 97798XXXXXXXX
// +97798XXXXXXXX

// Stored format:
// +97798XXXXXXXX

const normalizePhone = (phone) => {
  if (typeof phone !== 'string' && typeof phone !== 'number') {
    return null;
  }

  let number = String(phone).replace(/[\s-]/g, '');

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

// HASH VALUE

const hashValue = (value) => {
  return crypto
    .createHash('sha256')
    .update(value)
    .digest('hex');
};

// GET PHONE ACCOUNTS

const getPhoneAccounts = async (phone) => {
  const accounts = await User.find({
    phone: { $ne: null, $exists: true }
  })
    .select('name email phone')
    .lean();

  return accounts.filter(
    (account) => normalizePhone(account.phone) === phone
  );
};

// VALIDATE PASSWORD

const validatePassword = (password) => {
  return (
    typeof password === 'string' &&
    password.length >= PASSWORD_MIN_LENGTH
  );
};


// ==================================================
// PATIENT REGISTRATION
// POST /api/auth/register
// ==================================================

exports.register = async (req, res) => {
  let consumedOtp = false;

  try {
    const {
      name,
      email,
      password,
      phone,
      verificationToken
    } = req.body;

    // Validate required fields.
    if (
      !name ||
      !email ||
      !password ||
      !phone ||
      !verificationToken
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Name, email, phone, password and email verification are required.'
      });
    }

    // Validate input types.
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      typeof verificationToken !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input format.'
      });
    }

    const cleanName = normalizePersonName(name);
    const cleanEmail = normalizeEmail(email);
    const cleanPhone = normalizePhone(phone);

    // Validate person name.
    if (!isValidPersonName(cleanName)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid name using letters only.'
      });
    }

    // Validate email.
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    // Validate phone.
    if (!cleanPhone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid Nepal mobile number.'
      });
    }

    // Validate password.
    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters.'
      });
    }

    if (verificationToken.length < 32) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email verification token.'
      });
    }

    // Check existing email.
    const existingUser = await User.findOne({
      email: cleanEmail
    }).select('_id');

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Check maximum accounts per phone.
    const phoneAccounts = await getPhoneAccounts(cleanPhone);

    if (phoneAccounts.length >= MAX_ACCOUNTS_PER_PHONE) {
      return res.status(409).json({
        success: false,
        message:
          'This phone number has already been used for two accounts.'
      });
    }

    // Check duplicate names for an existing phone.
    const duplicateName = phoneAccounts.some(
      (account) =>
        account.name.trim().toLowerCase() ===
        cleanName.toLowerCase()
    );

    if (duplicateName) {
      return res.status(409).json({
        success: false,
        message:
          'A different name is required when using an existing phone number.'
      });
    }

    // Hash verification token.
    const verificationTokenHash = hashValue(verificationToken);

    // Consume verified patient registration OTP.
    const verifiedOtp = await OtpVerification.findOneAndDelete({
      email: cleanEmail,
      purpose: VERIFICATION_PURPOSES.PATIENT_REGISTRATION,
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

    consumedOtp = true;

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password: hashedPassword,
      role: 'patient',
      status: 'active',
      isEmailVerified: true,
      tokenVersion: 0
    });

    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: 'Patient registration successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        isEmailVerified: user.isEmailVerified
      }
    });

  } catch (error) {
    console.error('Patient registration error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email or registration information is already in use.'
      });
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: consumedOtp
        ? 'Registration could not be completed. Please request a new OTP and try again.'
        : 'Server error during registration.'
    });
  }
};


// ==================================================
// LOGIN
// POST /api/auth/login
// ==================================================

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    if (
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input format.'
      });
    }

    const cleanEmail = normalizeEmail(email);

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const user = await User.findOne({
      email: cleanEmail
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Email verification is required for patients and pharmacies.
    // Admin accounts do not require email verification.
    if (
      user.role !== 'admin' &&
      user.isEmailVerified !== true
    ) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.'
      });
    }

    // Check account status.
    if (user.status === 'pending') {
      return res.status(403).json({
        success: false,
        message: 'Your account is pending approval.'
      });
    }

    if (user.status === 'rejected') {
      return res.status(403).json({
        success: false,
        message: 'Your account registration has been rejected.'
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended.'
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Your account is not active.'
      });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        isEmailVerified: user.isEmailVerified
      }
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error during login.'
    });
  }
};


// ==================================================
// GET PROFILE
// GET /api/auth/profile
// ==================================================

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      'name email phone role status isEmailVerified createdAt'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully.',
      user
    });

  } catch (error) {
    console.error('Get profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while retrieving profile.'
    });
  }
};


// ==================================================
// UPDATE PROFILE
// PUT /api/auth/profile
// ==================================================

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    const updates = {};

    // Validate updated name.
    if (name !== undefined) {
      if (!isValidPersonName(name)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid name using letters only.'
        });
      }

      updates.name = normalizePersonName(name);
    }

    // Validate updated phone.
    if (phone !== undefined) {
      if (phone === null || phone === '') {
        updates.phone = null;
      } else {
        const normalizedPhone = normalizePhone(phone);

        if (!normalizedPhone) {
          return res.status(400).json({
            success: false,
            message: 'Please provide a valid Nepal mobile number.'
          });
        }

        // Exclude current user when checking phone limit.
        const phoneAccounts = await getPhoneAccounts(normalizedPhone);

        const otherAccounts = phoneAccounts.filter(
          (account) =>
            account._id?.toString() !== req.user.id.toString()
        );

        if (otherAccounts.length >= MAX_ACCOUNTS_PER_PHONE) {
          return res.status(409).json({
            success: false,
            message:
              'This phone number has already been used for two accounts.'
          });
        }

        const currentUser = await User.findById(req.user.id).select('name');

        const duplicateName = otherAccounts.some(
          (account) =>
            account.name.trim().toLowerCase() ===
            (updates.name || currentUser?.name || '').trim().toLowerCase()
        );

        if (duplicateName) {
          return res.status(409).json({
            success: false,
            message:
              'A different name is required when using an existing phone number.'
          });
        }

        updates.phone = normalizedPhone;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update.'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select(
      'name email phone role status isEmailVerified createdAt'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user
    });

  } catch (error) {
    console.error('Update profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while updating profile.'
    });
  }
};


// ==================================================
// CHANGE PASSWORD
// PATCH /api/auth/change-password
// ==================================================

exports.changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'All password fields are required.'
      });
    }

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input format.'
      });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters.'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirmation do not match.'
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password.'
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.'
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    // Invalidate previously issued JWT tokens.
    user.tokenVersion = (user.tokenVersion || 0) + 1;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in again.'
    });

  } catch (error) {
    console.error('Change password error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error while changing password.'
    });
  }
};


// ==================================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// ==================================================

exports.forgotPassword = async (req, res) => {
  // Reuse the central OTP service.
  // Purpose is fixed and cannot be supplied by client.
  req.body.purpose = VERIFICATION_PURPOSES.FORGOT_PASSWORD;

  return otpController.sendOtp(req, res);
};


// ==================================================
// RESET PASSWORD USING VERIFIED OTP
// PATCH /api/auth/reset-password
// ==================================================

exports.resetPassword = async (req, res) => {
  try {
    const {
      email,
      verificationToken,
      newPassword,
      confirmPassword
    } = req.body;

    if (
      !email ||
      !verificationToken ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Email, verification token, new password and confirm password are required.'
      });
    }

    if (
      typeof email !== 'string' ||
      typeof verificationToken !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input format.'
      });
    }

    const cleanEmail = normalizeEmail(email);

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters.'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    if (verificationToken.length < 32) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification token.'
      });
    }

    const verificationTokenHash = hashValue(verificationToken);

    // Consume one-time forgot-password verification.
    const verifiedOtp = await OtpVerification.findOneAndDelete({
      email: cleanEmail,
      purpose: VERIFICATION_PURPOSES.FORGOT_PASSWORD,
      verifiedAt: { $ne: null },
      verificationTokenHash,
      verificationExpiresAt: { $gt: new Date() }
    });

    if (!verifiedOtp) {
      return res.status(403).json({
        success: false,
        message:
          'Password reset verification is invalid, expired or already used. Please request a new OTP.'
      });
    }

    const user = await User.findOne({
      email: cleanEmail
    }).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Unable to reset password. Please request a new OTP.'
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    // Clear legacy reset-link fields.
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    // Invalidate existing JWT sessions.
    user.tokenVersion = (user.tokenVersion || 0) + 1;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Please log in again.'
    });

  } catch (error) {
    console.error('Reset password error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to reset password. Please try again.'
    });
  }
};


// ==================================================
// LOGOUT
// POST /api/auth/logout
// ==================================================

exports.logout = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Invalidate previously issued JWT tokens.
    user.tokenVersion = (user.tokenVersion || 0) + 1;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Logout successful. All active sessions have been invalidated.'
    });

  } catch (error) {
    console.error('Logout error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error during logout.'
    });
  }
};

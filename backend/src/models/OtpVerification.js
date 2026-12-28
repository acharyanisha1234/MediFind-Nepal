
const mongoose = require('mongoose');

const otpVerificationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    purpose: {
      type: String,
      required: true,
      enum: [
        'patient_registration',
        'pharmacy_registration',
        'forgot_password'
      ]
    },

    // Hashed six-digit OTP
    otpHash: {
      type: String,
      required: true,
      select: false
    },

    // OTP expiry or verification proof expiry
    expiresAt: {
      type: Date,
      required: true
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0
    },

    lastSentAt: {
      type: Date,
      default: Date.now
    },

    verifiedAt: {
      type: Date,
      default: null
    },

    // Hashed one-time verification token
    verificationTokenHash: {
      type: String,
      default: null,
      select: false
    },

    // Verification token expiry
    verificationExpiresAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// One OTP record per email and purpose
otpVerificationSchema.index(
  { email: 1, purpose: 1 },
  { unique: true }
);

// Automatically remove expired OTP and verification records
otpVerificationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const OtpVerification = mongoose.model(
  'OtpVerification',
  otpVerificationSchema
);

module.exports = OtpVerification;

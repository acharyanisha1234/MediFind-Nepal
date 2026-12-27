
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

    otpHash: {
      type: String,
      required: true,
      select: false
    },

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

    // Hash of the one-time proof returned after OTP verification
    verificationTokenHash: {
      type: String,
      default: null,
      select: false
    },

    // Verification proof expiry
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

// Automatically remove expired OTP records
otpVerificationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const OtpVerification = mongoose.model(
  'OtpVerification',
  otpVerificationSchema
);

module.exports = OtpVerification;

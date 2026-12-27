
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
      default: 0
    },

    lastSentAt: {
      type: Date,
      default: Date.now
    },

    verifiedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

otpVerificationSchema.index(
  { email: 1, purpose: 1 },
  { unique: true }
);

otpVerificationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const OtpVerification = mongoose.model(
  'OtpVerification',
  otpVerificationSchema
);

module.exports = OtpVerification;

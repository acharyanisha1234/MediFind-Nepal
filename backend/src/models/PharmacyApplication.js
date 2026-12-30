const mongoose = require('mongoose');
const {
  isValidPersonName
} = require('../utils/nameValidation');

const pharmacyApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },

    pharmacyName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, 'Pharmacy name must contain at least 2 characters'],
      maxlength: [100, 'Pharmacy name cannot exceed 100 characters']
    },

    ownerName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, 'Owner name must contain at least 2 characters'],
      maxlength: [60, 'Owner name cannot exceed 60 characters'],
      validate: {
        validator: isValidPersonName,
        message: 'Please enter a valid pharmacist or owner name.'
      }
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true,
      trim: true
    },

    registrationNumber: {
      type: String,
      required: true,
      trim: true
    },

    documents: [
      {
        documentType: {
          type: String,
          enum: [
            'pharmacy_license',
            'pharmacist_certificate',
            'owner_identity'
          ],
          required: true
        },

        originalName: {
          type: String,
          required: true
        },

        storageKey: {
          type: String,
          required: true
        },

        mimeType: {
          type: String,
          required: true
        },

        size: {
          type: Number,
          required: true
        }
      }
    ],

    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending',
      required: true
    },

    // Admin response deadline: 24 hours after application creation.
    responseDeadline: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      required: true
    },

    // Tracks whether the 1-hour reminder email has been sent.
    deadlineReminderSentAt: {
      type: Date,
      default: null
    },

    // Tracks whether the overdue notification has been sent.
    overdueNotificationSentAt: {
      type: Date,
      default: null
    },

    rejectionReason: {
      type: String,
      default: null
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const PharmacyApplication = mongoose.model(
  'PharmacyApplication',
  pharmacyApplicationSchema
);

module.exports = PharmacyApplication;
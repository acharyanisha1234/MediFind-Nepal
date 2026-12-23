
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true
    },

    phone: {
      type: String,
      trim: true,
      default: null
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false
    },

    role: {
      type: String,
      enum: ['patient', 'pharmacy', 'admin'],
      default: 'patient',
      required: true
    },

    status: {
      type: String,
      enum: ['active', 'pending', 'rejected', 'suspended'],
      default: 'active',
      required: true
    },

    // Password reset token (hashed before database storage)
    resetPasswordToken: {
      type: String,
      default: null,
      select: false
    },

    // Password reset token expiration time
    resetPasswordExpires: {
      type: Date,
      default: null,
      select: false
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model('User', userSchema);

module.exports = User;

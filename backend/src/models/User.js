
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

    // Phone number can be shared by up to two accounts.
    // The maximum account limit will be enforced in registration controllers.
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
      default: 'patient'
    },

    status: {
      type: String,
      enum: ['active', 'pending', 'rejected', 'suspended'],
      default: 'active'
    },

    // Email must be verified before a new account can log in.
    isEmailVerified: {
      type: Boolean,
      default: false
    },

    // Used to invalidate previously issued JWT tokens.
    tokenVersion: {
      type: Number,
      default: 0
    },

    // Password reset token (hashed).
    resetPasswordToken: {
      type: String,
      default: null,
      select: false
    },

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

const mongoose = require('mongoose');

// Define the User schema
const userSchema = new mongoose.Schema(
  {
    // User's full name
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },

    // User's email address (must be unique)
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true
    },

    // User's password
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6
    },

    // Define user role with patient as the default role
    role: {
      type: String,
      enum: ['patient', 'pharmacy', 'admin'],
      default: 'patient'
    },

    // User's contact number (optional)
    phone: {
      type: String,
      default: null
    }
  },

  // Automatically add createdAt and updatedAt fields
  { timestamps: true }
);

// Exclude password when converting user documents to JSON
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  }
});

// Export the User model
module.exports = mongoose.model('User', userSchema);
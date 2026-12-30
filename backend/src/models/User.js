
const mongoose = require('mongoose');

// Validate a person's name.
// Supports English and Nepali Unicode characters.
const isValidPersonName = (value) => {
  if (typeof value !== 'string') {
    return false;
  }

  const name = value.normalize('NFKC').trim().replace(/\s+/g, ' ');

  // Name length validation
  if (name.length < 2 || name.length > 60) {
    return false;
  }

  // Only letters, combining marks, spaces, apostrophes,
  // hyphens and periods are allowed.
  const namePattern =
    /^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*\.?$/u;

  if (!namePattern.test(name)) {
    return false;
  }

  const compactName = name
    .replace(/[\s.'-]/g, '')
    .toLowerCase();

  // Reject repeated-character names.
  if (/^(.)\1{2,}$/u.test(compactName)) {
    return false;
  }

  // Reject common placeholder and keyboard names.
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
    'null',
    'asdfgh',
    'asdfghjkl',
    'zxcv',
    'zxcvb',
    'qwert',
    'qwertyuiop',
    'password'
  ];

  if (blockedNames.includes(compactName)) {
    return false;
  }

  // Reject keyboard sequences even when combined with other letters.
  const keyboardPatterns = [
    /qwerty/i,
    /asdfgh/i,
    /zxcvbn/i,
    /qwert/i,
    /asdf/i,
    /zxcv/i
  ];

  if (keyboardPatterns.some((pattern) => pattern.test(compactName))) {
    return false;
  }

  // Reject random Latin-letter combinations without vowels.
  // Nepali Unicode names are not affected by this check.
  const words = name
    .replace(/[.'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const word of words) {
    if (/\p{Script=Latin}/u.test(word)) {
      const latinLetters = word.match(/\p{Script=Latin}/gu) || [];

      if (
        latinLetters.length >= 3 &&
        !/[aeiouy]/i.test(word)
      ) {
        return false;
      }
    }
  }

  return true;
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must contain at least 2 characters'],
      maxlength: [60, 'Name cannot exceed 60 characters'],
      validate: {
        validator: isValidPersonName,
        message:
          'Please enter a valid name. Random letters, numbers, invalid symbols and placeholder names are not allowed.'
      }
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

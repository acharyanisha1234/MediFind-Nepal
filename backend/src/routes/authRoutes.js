
const express = require('express');

const {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new patient
// @access  Public
router.post('/register', register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', login);

// @route   POST /api/auth/logout
// @desc    Logout user and invalidate all sessions
// @access  Private
router.post(
  '/logout',
  verifyToken,
  logout
);

// @route   GET /api/auth/profile
// @desc    Get authenticated user's profile
// @access  Private
router.get(
  '/profile',
  verifyToken,
  getProfile
);

// @route   PUT /api/auth/profile
// @desc    Update authenticated user's profile
// @access  Private
router.put(
  '/profile',
  verifyToken,
  updateProfile
);

// @route   PATCH /api/auth/change-password
// @desc    Change authenticated user's password
// @access  Private
router.patch(
  '/change-password',
  verifyToken,
  changePassword
);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post(
  '/forgot-password',
  forgotPassword
);

// @route   PATCH /api/auth/reset-password/:token
// @desc    Reset password using email token
// @access  Public
router.patch(
  '/reset-password/:token',
  resetPassword
);

// @route   GET /api/auth/patient
// @desc    Access patient-only route
// @access  Private - Patient
router.get(
  '/patient',
  verifyToken,
  authorizeRoles('patient'),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Patient access granted'
    });
  }
);

// @route   GET /api/auth/pharmacy
// @desc    Access pharmacy-only route
// @access  Private - Pharmacy
router.get(
  '/pharmacy',
  verifyToken,
  authorizeRoles('pharmacy'),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Pharmacy access granted'
    });
  }
);

// @route   GET /api/auth/admin
// @desc    Access admin-only route
// @access  Private - Admin
router.get(
  '/admin',
  verifyToken,
  authorizeRoles('admin'),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Admin access granted'
    });
  }
);

module.exports = router;

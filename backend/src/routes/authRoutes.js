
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


// PUBLIC AUTHENTICATION ROUTES


// @route   POST /api/auth/register
// @desc    Register a new patient after OTP verification
// @access  Public
router.post('/register', register);

// @route   POST /api/auth/login
// @desc    Login patient, pharmacy or admin
// @access  Public
router.post('/login', login);

// @route   POST /api/auth/forgot-password
// @desc    Send forgot-password OTP
// @access  Public
router.post('/forgot-password', forgotPassword);

// @route   PATCH /api/auth/reset-password
// @desc    Reset password using verified OTP proof
// @access  Public
router.patch('/reset-password', resetPassword);


// PRIVATE AUTHENTICATION ROUTES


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


// ROLE-BASED ROUTES


// @route   GET /api/auth/patient
// @desc    Access patient-only route
// @access  Private - Patient
router.get(
  '/patient',
  verifyToken,
  authorizeRoles('patient'),
  (req, res) => {
    return res.status(200).json({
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
    return res.status(200).json({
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
    return res.status(200).json({
      success: true,
      message: 'Admin access granted'
    });
  }
);

module.exports = router;

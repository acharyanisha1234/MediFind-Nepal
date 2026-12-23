const express = require('express');

const {
  register,
  login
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

// @route   GET /api/auth/profile
// @desc    Get authenticated user's profile
// @access  Private
router.get(
  '/profile',
  verifyToken,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        status: req.user.status
      }
    });
  }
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


const express = require('express');

const {
  getPendingApplications,
  approvePharmacy,
  rejectPharmacy,
  getPharmacyDocuments,
  getAllPharmacyApplications,
  getDashboardStatistics,
  markApplicationUnderReview
} = require('../controllers/adminController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

// Get all pharmacy applications with status filter and pagination
router.get(
  '/pharmacies',
  verifyToken,
  authorizeRoles('admin'),
  getAllPharmacyApplications
);

// Get pending pharmacy applications only
router.get(
  '/pharmacies/pending',
  verifyToken,
  authorizeRoles('admin'),
  getPendingApplications
);

// Get admin dashboard statistics
router.get(
  '/dashboard/statistics',
  verifyToken,
  authorizeRoles('admin'),
  getDashboardStatistics
);

// Mark a pending pharmacy application as under review
router.patch(
  '/pharmacies/:applicationId/review',
  verifyToken,
  authorizeRoles('admin'),
  markApplicationUnderReview
);

// Approve a pharmacy application
router.patch(
  '/pharmacies/:applicationId/approve',
  verifyToken,
  authorizeRoles('admin'),
  approvePharmacy
);

// Reject a pharmacy application with a reason
router.patch(
  '/pharmacies/:applicationId/reject',
  verifyToken,
  authorizeRoles('admin'),
  rejectPharmacy
);

// Retrieve pharmacy application documents securely
router.get(
  '/pharmacies/:applicationId/documents',
  verifyToken,
  authorizeRoles('admin'),
  getPharmacyDocuments
);

module.exports = router;


const express = require('express');

const {
  getPendingApplications,
  approvePharmacy,
  rejectPharmacy,
  getPharmacyDocuments,
  getAllPharmacyApplications,
  getDashboardStatistics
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

// Approve a pending pharmacy application
router.patch(
  '/pharmacies/:applicationId/approve',
  verifyToken,
  authorizeRoles('admin'),
  approvePharmacy
);

// Reject a pending pharmacy application with reason
router.patch(
  '/pharmacies/:applicationId/reject',
  verifyToken,
  authorizeRoles('admin'),
  rejectPharmacy
);

// Retrieve pharmacy application documents using secure URLs
router.get(
  '/pharmacies/:applicationId/documents',
  verifyToken,
  authorizeRoles('admin'),
  getPharmacyDocuments
);

module.exports = router;


const express = require('express');

const {
  getPendingApplications,
  approvePharmacy,
  rejectPharmacy,
  getPharmacyDocuments,
  getAllPharmacyApplications
} = require('../controllers/adminController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

// Get all pharmacy applications
router.get(
  '/pharmacies',
  verifyToken,
  authorizeRoles('admin'),
  getAllPharmacyApplications
);

// Get pending pharmacy applications
router.get(
  '/pharmacies/pending',
  verifyToken,
  authorizeRoles('admin'),
  getPendingApplications
);

// Approve pharmacy application
router.patch(
  '/pharmacies/:applicationId/approve',
  verifyToken,
  authorizeRoles('admin'),
  approvePharmacy
);

// Reject pharmacy application
router.patch(
  '/pharmacies/:applicationId/reject',
  verifyToken,
  authorizeRoles('admin'),
  rejectPharmacy
);

// Get pharmacy application documents
router.get(
  '/pharmacies/:applicationId/documents',
  verifyToken,
  authorizeRoles('admin'),
  getPharmacyDocuments
);

module.exports = router;

const express = require('express');

const {
  getPendingApplications,
  approvePharmacy,
  rejectPharmacy,
  getPharmacyDocuments,
  getAllPharmacyApplications,
  getDashboardStatistics,
  markApplicationUnderReview,
  getAllPatients,
  updatePatientStatus,
  getRegisteredPharmacies,
  updatePharmacyAccountStatus
} = require('../controllers/adminController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

// All routes in this file require an authenticated admin.
router.use(verifyToken);
router.use(authorizeRoles('admin'));

// Dashboard statistics.
router.get(
  '/dashboard/statistics',
  getDashboardStatistics
);

// Patient management.
router.get(
  '/patients',
  getAllPatients
);

router.patch(
  '/patients/:userId/status',
  updatePatientStatus
);

// Pharmacy account management.
// Only approved pharmacy applications are included.
router.get(
  '/pharmacies/registered',
  getRegisteredPharmacies
);

router.patch(
  '/pharmacies/accounts/:userId/status',
  updatePharmacyAccountStatus
);

// Pharmacy application management.
router.get(
  '/pharmacies',
  getAllPharmacyApplications
);

router.get(
  '/pharmacies/pending',
  getPendingApplications
);

router.patch(
  '/pharmacies/:applicationId/review',
  markApplicationUnderReview
);

router.patch(
  '/pharmacies/:applicationId/approve',
  approvePharmacy
);

router.patch(
  '/pharmacies/:applicationId/reject',
  rejectPharmacy
);

// Secure pharmacy application document access.
router.get(
  '/pharmacies/:applicationId/documents',
  getPharmacyDocuments
);

module.exports = router;
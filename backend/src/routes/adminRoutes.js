const express = require('express');

const {
  getPendingApplications,
  approvePharmacy,
  rejectPharmacy
} = require('../controllers/adminController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();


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
module.exports = router;
const express = require('express');

const {
  getPendingApplications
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

module.exports = router;
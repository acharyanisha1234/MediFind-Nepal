
const express = require('express');

const router = express.Router();

const {
  registerPharmacy
} = require('../controllers/pharmacyController');

const {
  uploadPharmacyDocuments
} = require('../middleware/uploadMiddleware');

// Pharmacy registration
router.post(
  '/register',
  uploadPharmacyDocuments,
  registerPharmacy
);

module.exports = router;

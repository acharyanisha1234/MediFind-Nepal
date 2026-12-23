
const multer = require('multer');

// Maximum file size: 5 MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Allowed document formats
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png'
];

// Store files temporarily in memory.
// Files will be uploaded to private AWS S3 storage.
const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 3,
    fields: 10
  },

  fileFilter: (req, file, callback) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return callback(
        new Error('Only PDF, JPG and PNG documents are allowed.')
      );
    }

    callback(null, true);
  }
});

// Expected pharmacy registration document fields
const uploadFields = upload.fields([
  { name: 'pharmacyLicense', maxCount: 1 },
  { name: 'pharmacistCertificate', maxCount: 1 },
  { name: 'ownerIdentity', maxCount: 1 }
]);

// Handle upload errors
exports.uploadPharmacyDocuments = (req, res, next) => {
  uploadFields(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Each document must be smaller than 5 MB.'
          });
        }

        if (error.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            success: false,
            message: 'Maximum 3 documents can be uploaded.'
          });
        }

        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    next();
  });
};


const multer = require('multer');

// Maximum file size: 5 MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Allowed document formats
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png'
];

// Store files temporarily in memory
const storage = multer.memoryStorage();

// Configure Multer
const upload = multer({
  storage,

  limits: {
    fileSize: MAX_FILE_SIZE
  }
});


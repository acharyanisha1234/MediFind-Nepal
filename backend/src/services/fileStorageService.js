
const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand
} = require('@aws-sdk/client-s3');

const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const crypto = require('crypto');
const path = require('path');

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1'
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  'application/pdf': {
    extension: 'pdf',
    signature: (buffer) =>
      buffer.subarray(0, 5).toString() === '%PDF-'
  },

  'image/jpeg': {
    extension: 'jpg',
    signature: (buffer) =>
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
  },

  'image/png': {
    extension: 'png',
    signature: (buffer) =>
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )
  }
};

// Validate uploaded document
const validateFile = (file) => {
  if (!file || !file.buffer) {
    throw new Error('Document file is required');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File size must not exceed 5 MB');
  }

  const fileType = ALLOWED_TYPES[file.mimetype];

  if (!fileType) {
    throw new Error('Only PDF, JPG, JPEG and PNG files are allowed');
  }

  if (!fileType.signature(file.buffer)) {
    throw new Error('File content does not match its file type');
  }

  return fileType;
};

// Upload document to private S3 bucket
exports.uploadFile = async (file, applicationId, documentType) => {
  if (!BUCKET_NAME) {
    throw new Error('AWS_S3_BUCKET is not configured');
  }

  if (!applicationId || !documentType) {
    throw new Error('Application ID and document type are required');
  }

  const fileType = validateFile(file);

  const storageKey = [
    'pharmacy-applications',
    applicationId.toString(),
    documentType,
    `${crypto.randomUUID()}.${fileType.extension}`
  ].join('/');

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: storageKey,
      Body: file.buffer,
      ContentType: file.mimetype,
      ContentLength: file.size
    })
  );

  return {
    originalName: path.basename(file.originalname.replace(/\\/g, '/')),
    storageKey,
    mimeType: file.mimetype,
    size: file.size
  };
};

// Generate temporary private document URL
exports.getPrivateFileUrl = async (storageKey) => {
  if (!BUCKET_NAME) {
    throw new Error('AWS_S3_BUCKET is not configured');
  }

  if (!storageKey) {
    throw new Error('Document storage key is required');
  }

  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: storageKey
  });

  return getSignedUrl(s3, command, {
    expiresIn: 300
  });
};

// Delete document from S3
exports.deleteFile = async (storageKey) => {
  if (!BUCKET_NAME) {
    throw new Error('AWS_S3_BUCKET is not configured');
  }

  if (!storageKey) {
    throw new Error('Document storage key is required');
  }

  await s3.send(
    new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: storageKey
    })
  );

  return true;
};

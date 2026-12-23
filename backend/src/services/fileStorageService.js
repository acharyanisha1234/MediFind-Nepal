
const {
  S3Client,
  PutObjectCommand
} = require('@aws-sdk/client-s3');

const crypto = require('crypto');
const path = require('path');

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1'
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET;

// Upload document to AWS S3
exports.uploadFile = async (file, applicationId, documentType) => {
  const storageKey = [
    'pharmacy-applications',
    applicationId.toString(),
    documentType,
    `${crypto.randomUUID()}${path.extname(file.originalname)}`
  ].join('/');

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: storageKey,
      Body: file.buffer,
      ContentType: file.mimetype
    })
  );

  return {
    originalName: path.basename(file.originalname),
    storageKey,
    mimeType: file.mimetype,
    size: file.size
  };
};

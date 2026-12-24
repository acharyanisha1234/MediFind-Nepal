
const nodemailer = require('nodemailer');

// Configure SMTP transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

// Basic HTML escaping for dynamic email content
const escapeHtml = (value = '') => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };

    return entities[character];
  });
};

// Common email layout
const emailLayout = (title, content) => {
  return `
    <div style="font-family: Arial, sans-serif; background:#f4faf8; padding:30px;">
      <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:10px; overflow:hidden;">
        <div style="background:#0B6E5B; padding:22px; text-align:center;">
          <h2 style="color:#ffffff; margin:0;">MediFind Nepal</h2>
        </div>

        <div style="padding:30px; color:#333333;">
          <h2 style="color:#0F2E3D;">${title}</h2>
          ${content}
        </div>

        <div style="padding:18px; text-align:center; background:#f4f7f6; color:#777777; font-size:12px;">
          This is an automated email from MediFind Nepal.
          Please do not reply directly to this email.
        </div>
      </div>
    </div>
  `;
};

// Send email
const sendEmail = async ({ to, subject, html }) => {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASSWORD ||
    !process.env.EMAIL_FROM
  ) {
    throw new Error(
      'Email service environment variables are not configured'
    );
  }

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html
  });
};

// 1. Send confirmation email to pharmacy
const sendPharmacyApplicationReceived = async ({
  to,
  ownerName,
  pharmacyName,
  applicationId,
  responseDeadline
}) => {
  const content = `
    <p>Hello ${escapeHtml(ownerName)},</p>

    <p>
      Your pharmacy registration application for
      <strong>${escapeHtml(pharmacyName)}</strong>
      has been successfully submitted to MediFind Nepal.
    </p>

    <p><strong>Application ID:</strong> ${escapeHtml(applicationId)}</p>

    <p><strong>Current Status:</strong> Pending</p>

    <p>
      Our admin team aims to review your application and provide a
      response within 24 hours of submission.
    </p>

    <p>
      <strong>Expected response deadline:</strong>
      ${new Date(responseDeadline).toLocaleString('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kathmandu'
      })} (Nepal Time)
    </p>

    <p>
      You will receive another email when your application is approved
      or rejected.
    </p>

    <p>Thank you for choosing MediFind Nepal.</p>
  `;

  return sendEmail({
    to,
    subject: 'MediFind Nepal - Pharmacy Application Received',
    html: emailLayout('Application Received', content)
  });
};

// 2. Notify admin about a new application
const sendAdminNewApplicationNotification = async ({
  to,
  ownerName,
  pharmacyName,
  email,
  applicationId,
  responseDeadline
}) => {
  const content = `
    <p>Hello Admin,</p>

    <p>A new pharmacy registration application has been submitted.</p>

    <p><strong>Pharmacy:</strong> ${escapeHtml(pharmacyName)}</p>
    <p><strong>Owner:</strong> ${escapeHtml(ownerName)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Application ID:</strong> ${escapeHtml(applicationId)}</p>

    <p>
      <strong>Response deadline:</strong>
      ${new Date(responseDeadline).toLocaleString('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kathmandu'
      })} (Nepal Time)
    </p>

    <p>Please review the application within 24 hours.</p>
  `;

  return sendEmail({
    to,
    subject: 'MediFind Nepal - New Pharmacy Application',
    html: emailLayout('New Pharmacy Application', content)
  });
};

// 3. Notify pharmacy when application is approved
const sendPharmacyApprovalEmail = async ({
  to,
  ownerName,
  pharmacyName
}) => {
  const content = `
    <p>Hello ${escapeHtml(ownerName)},</p>

    <p>
      Good news! Your pharmacy registration application for
      <strong>${escapeHtml(pharmacyName)}</strong>
      has been approved.
    </p>

    <p>Your pharmacy account is now active.</p>

    <p>You can now log in to MediFind Nepal using your registered
    email address and password.</p>

    <p>Thank you for joining MediFind Nepal.</p>
  `;

  return sendEmail({
    to,
    subject: 'MediFind Nepal - Pharmacy Application Approved',
    html: emailLayout('Application Approved', content)
  });
};

// 4. Notify pharmacy when application is rejected
const sendPharmacyRejectionEmail = async ({
  to,
  ownerName,
  pharmacyName,
  rejectionReason
}) => {
  const content = `
    <p>Hello ${escapeHtml(ownerName)},</p>

    <p>
      We regret to inform you that your pharmacy registration
      application for <strong>${escapeHtml(pharmacyName)}</strong>
      has been rejected.
    </p>

    <p><strong>Reason:</strong></p>

    <div style="background:#f4f7f6; padding:15px; border-radius:6px;">
      ${escapeHtml(rejectionReason)}
    </div>

    <p>
      Please review the reason provided. You may contact the
      MediFind Nepal support team if you need clarification.
    </p>
  `;

  return sendEmail({
    to,
    subject: 'MediFind Nepal - Pharmacy Application Update',
    html: emailLayout('Application Rejected', content)
  });
};

// 5. Send deadline reminder to admin
const sendAdminDeadlineReminder = async ({
  to,
  pharmacyName,
  applicationId,
  responseDeadline,
  reminderType
}) => {
  const isOverdue = reminderType === 'overdue';

  const content = `
    <p>Hello Admin,</p>

    <p>
      ${isOverdue
        ? 'A pharmacy application has passed its 24-hour response deadline and is still awaiting a final decision.'
        : 'A pharmacy application is approaching its 24-hour response deadline.'}
    </p>

    <p><strong>Pharmacy:</strong> ${escapeHtml(pharmacyName)}</p>
    <p><strong>Application ID:</strong> ${escapeHtml(applicationId)}</p>

    <p>
      <strong>Response deadline:</strong>
      ${new Date(responseDeadline).toLocaleString('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kathmandu'
      })} (Nepal Time)
    </p>

    <p>Please review this application as soon as possible.</p>
  `;

  return sendEmail({
    to,
    subject: isOverdue
      ? 'MediFind Nepal - Overdue Pharmacy Application'
      : 'MediFind Nepal - Pharmacy Application Deadline Reminder',
    html: emailLayout(
      isOverdue ? 'Application Overdue' : 'Deadline Reminder',
      content
    )
  });
};

module.exports = {
  sendEmail,
  sendPharmacyApplicationReceived,
  sendAdminNewApplicationNotification,
  sendPharmacyApprovalEmail,
  sendPharmacyRejectionEmail,
  sendAdminDeadlineReminder
};

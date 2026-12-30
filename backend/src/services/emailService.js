
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD?.replace(/\s/g, '')
  },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000
});

// Check SMTP connection when the backend starts
const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log('Gmail SMTP connection successful.');
  } catch (error) {
    console.error('Gmail SMTP connection failed:', {
      code: error.code,
      message: error.message,
      response: error.response
    });
  }
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      throw new Error('SMTP credentials are missing.');
    }

    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html
    });

    console.log('Email sending result:', {
      messageId: result.messageId,
      accepted: result.accepted,
      rejected: result.rejected,
      response: result.response
    });

    if (!result.accepted || result.accepted.length === 0) {
      throw new Error('SMTP server did not accept the recipient.');
    }

    return result;
  } catch (error) {
    console.error('Email sending failed:', {
      code: error.code,
      message: error.message,
      response: error.response
    });

    throw error;
  }
};

module.exports = {
  sendEmail,
  verifyEmailConnection
};

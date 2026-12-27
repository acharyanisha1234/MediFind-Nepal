const crypto = require('crypto');

const OtpVerification = require('../models/OtpVerification');
const User = require('../models/User');
const { sendEmail } = require('../services/emailService');

const OTP_EXPIRY_MINUTES = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

const VALID_PURPOSES = [
  'patient_registration',
  'pharmacy_registration',
  'forgot_password'
];

// Generate a secure six-digit OTP
const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP before storing it
const hashOtp = (otp) => {
  return crypto.createHash('sha256').update(otp).digest('hex');
};

// Send OTP email
const sendOtpEmail = async (email, otp, purpose) => {
  const purposeText =
    purpose === 'forgot_password'
      ? 'password reset'
      : 'email verification';

  await sendEmail({
    to: email,
    subject: 'MediFind Nepal - Email Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
        <h2 style="color: #2563eb;">MediFind Nepal</h2>
        <p>Your OTP for ${purposeText} is:</p>
        <h1 style="letter-spacing: 8px; color: #2563eb;">${otp}</h1>
        <p>This OTP will expire in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p>Do not share this code with anyone.</p>
        <p>If you did not request this code, please ignore this email.</p>
      </div>
    `
  });
};

// Send OTP
const sendOtp = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const purpose = req.body.purpose;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (!VALID_PURPOSES.includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP purpose.'
      });
    }

    const existingUser = await User.findOne({ email });

    // Registration requires an email that is not already registered
    if (
      existingUser &&
      ['patient_registration', 'pharmacy_registration'].includes(purpose)
    ) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Forgot password uses a generic response to protect account privacy
    if (purpose === 'forgot_password' && !existingUser) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists with this email, an OTP will be sent.'
      });
    }

    const existingOtp = await OtpVerification.findOne({
      email,
      purpose
    });

    if (existingOtp?.verifiedAt) {
      return res.status(400).json({
        success: false,
        message: 'This email has already been verified.'
      });
    }

    // Apply resend cooldown
    if (existingOtp) {
      const secondsSinceLastSent =
        (Date.now() - existingOtp.lastSentAt.getTime()) / 1000;

      if (secondsSinceLastSent < OTP_RESEND_COOLDOWN_SECONDS) {
        const remainingSeconds = Math.ceil(
          OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastSent
        );

        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
          remainingSeconds
        });
      }
    }

    const otp = generateOtp();

    const otpRecord = existingOtp || new OtpVerification({
      email,
      purpose
    });

    otpRecord.otpHash = hashOtp(otp);
    otpRecord.expiresAt = new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    );
    otpRecord.attempts = 0;
    otpRecord.lastSentAt = new Date();
    otpRecord.verifiedAt = null;

    await otpRecord.save();

    try {
      await sendOtpEmail(email, otp, purpose);
    } catch (emailError) {
      await OtpVerification.deleteOne({ _id: otpRecord._id });

      console.error('OTP email sending failed:', emailError.message);

      if (purpose === 'forgot_password') {
        return res.status(200).json({
          success: true,
          message: 'If an account exists with this email, an OTP will be sent.'
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Unable to send OTP email. Please try again later.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'OTP has been sent to your email.',
      expiresIn: OTP_EXPIRY_MINUTES * 60
    });
  } catch (error) {
    console.error('Send OTP error:', error);

    return res.status(500).json({
      success: false,
      message: 'Something went wrong while sending OTP.'
    });
  }
};

// Verify OTP
const verifyOtp = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const purpose = req.body.purpose;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid six-digit OTP.'
      });
    }

    if (!VALID_PURPOSES.includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP purpose.'
      });
    }

    const otpRecord = await OtpVerification.findOne({
      email,
      purpose
    }).select('+otpHash');

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'OTP not found. Please request a new OTP.'
      });
    }

    if (otpRecord.verifiedAt) {
      return res.status(200).json({
        success: true,
        message: 'Email has already been verified.'
      });
    }

    if (otpRecord.expiresAt.getTime() <= Date.now()) {
      await OtpVerification.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: 'Maximum OTP attempts reached. Please request a new OTP.'
      });
    }

    const submittedHash = Buffer.from(hashOtp(otp), 'hex');
    const storedHash = Buffer.from(otpRecord.otpHash, 'hex');

    const isValid =
      submittedHash.length === storedHash.length &&
      crypto.timingSafeEqual(submittedHash, storedHash);

    if (!isValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      const remainingAttempts = MAX_OTP_ATTEMPTS - otpRecord.attempts;

      return res.status(400).json({
        success: false,
        message: 'Incorrect OTP.',
        remainingAttempts
      });
    }

    otpRecord.verifiedAt = new Date();
    await otpRecord.save();

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully.'
    });
  } catch (error) {
    console.error('Verify OTP error:', error);

    return res.status(500).json({
      success: false,
      message: 'Something went wrong while verifying OTP.'
    });
  }
};

module.exports = {
  sendOtp,
  verifyOtp
};

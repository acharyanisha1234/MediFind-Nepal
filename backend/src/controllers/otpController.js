const crypto = require('crypto');

const OtpVerification = require('../models/OtpVerification');
const User = require('../models/User');

const { sendEmail } = require('../services/emailService');

const OTP_EXPIRY_MINUTES = 5;
const VERIFICATION_EXPIRY_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

const ALLOWED_PURPOSES = [
  'patient_registration',
  'pharmacy_registration',
  'forgot_password'
];

// Hash OTP and verification tokens using SHA-256
const hashValue = (value) => {
  return crypto
    .createHash('sha256')
    .update(value)
    .digest('hex');
};

// Generate a secure six-digit OTP
const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Generate a cryptographically secure verification token
const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Send OTP to the exact email provided by the user
exports.sendOtp = async (req, res) => {
  try {
    const { email, purpose } = req.body;

    if (!email || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP purpose are required.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (!ALLOWED_PURPOSES.includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP purpose.'
      });
    }

    // Check whether the email already has an account
    const existingUser = await User.findOne({
      email: normalizedEmail
    }).select('_id email role status');

    // Registration email must not already exist
    if (
      existingUser &&
      (
        purpose === 'patient_registration' ||
        purpose === 'pharmacy_registration'
      )
    ) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Do not reveal whether an email exists during password reset
    if (purpose === 'forgot_password' && !existingUser) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists with this email, an OTP will be sent.'
      });
    }

    // Check existing OTP record
    let otpRecord = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose
    });

    const now = new Date();

    // Do not issue another OTP if the current OTP was already verified
    if (otpRecord?.verifiedAt) {
      return res.status(400).json({
        success: false,
        message: 'This email has already been verified. Please continue with registration or password reset.'
      });
    }

    // Enforce resend cooldown
    if (otpRecord) {
      const secondsSinceLastSent =
        (now.getTime() - otpRecord.lastSentAt.getTime()) / 1000;

      if (secondsSinceLastSent < RESEND_COOLDOWN_SECONDS) {
        const remainingSeconds = Math.ceil(
          RESEND_COOLDOWN_SECONDS - secondsSinceLastSent
        );

        return res.status(429).json({
          success: false,
          message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
          remainingSeconds
        });
      }
    }

    const otp = generateOtp();

    const otpHash = hashValue(otp);

    const expiresAt = new Date(
      now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
    );

    if (!otpRecord) {
      otpRecord = new OtpVerification({
        email: normalizedEmail,
        purpose,
        otpHash,
        expiresAt,
        attempts: 0,
        lastSentAt: now,
        verifiedAt: null,
        verificationTokenHash: null,
        verificationExpiresAt: null
      });
    } else {
      otpRecord.otpHash = otpHash;
      otpRecord.expiresAt = expiresAt;
      otpRecord.attempts = 0;
      otpRecord.lastSentAt = now;
      otpRecord.verifiedAt = null;
      otpRecord.verificationTokenHash = null;
      otpRecord.verificationExpiresAt = null;
    }

    await otpRecord.save();

    const subject =
      purpose === 'forgot_password'
        ? 'MediFind Nepal - Password Reset OTP'
        : 'MediFind Nepal - Email Verification OTP';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>MediFind Nepal</h2>

        <p>Hello,</p>

        <p>
          Your verification OTP is:
        </p>

        <h1 style="letter-spacing: 8px; color: #2563eb;">
          ${otp}
        </h1>

        <p>
          This OTP will expire in ${OTP_EXPIRY_MINUTES} minutes.
        </p>

        <p>
          Do not share this OTP with anyone.
        </p>

        <p>
          If you did not request this OTP, please ignore this email.
        </p>

        <p>Regards,<br />MediFind Nepal Team</p>
      </div>
    `;

    try {
      await sendEmail({
        to: normalizedEmail,
        subject,
        html
      });
    } catch (emailError) {
      console.error('OTP email sending failed:', emailError.message);

      await OtpVerification.deleteOne({
        _id: otpRecord._id
      });

      if (purpose === 'forgot_password') {
        return res.status(200).json({
          success: true,
          message: 'If an account exists with this email, an OTP will be sent.'
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Unable to send OTP. Please try again.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'OTP has been sent to your email address.',
      expiresIn: OTP_EXPIRY_MINUTES * 60,
      resendAfter: RESEND_COOLDOWN_SECONDS
    });

  } catch (error) {
    console.error('Send OTP error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to process OTP request. Please try again.'
    });
  }
};

// Verify OTP and issue a one-time verification token
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp, purpose } = req.body;

    if (!email || !otp || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Email, OTP and purpose are required.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid six-digit OTP.'
      });
    }

    if (!ALLOWED_PURPOSES.includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP purpose.'
      });
    }

    const otpRecord = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose
    }).select('+otpHash +verificationTokenHash');

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'OTP not found. Please request a new OTP.'
      });
    }

    // Prevent reuse of an already verified OTP
    if (otpRecord.verifiedAt) {
      return res.status(400).json({
        success: false,
        message: 'This OTP has already been used.'
      });
    }

    // Check OTP expiry
    if (otpRecord.expiresAt <= new Date()) {
      await OtpVerification.deleteOne({
        _id: otpRecord._id
      });

      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new OTP.'
      });
    }

    // Check maximum incorrect attempts
    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await OtpVerification.deleteOne({
        _id: otpRecord._id
      });

      return res.status(429).json({
        success: false,
        message: 'Maximum OTP attempts exceeded. Please request a new OTP.'
      });
    }

    const submittedOtpHash = hashValue(String(otp));

    const storedOtpBuffer = Buffer.from(
      otpRecord.otpHash,
      'hex'
    );

    const submittedOtpBuffer = Buffer.from(
      submittedOtpHash,
      'hex'
    );

    const isOtpValid =
      storedOtpBuffer.length === submittedOtpBuffer.length &&
      crypto.timingSafeEqual(
        storedOtpBuffer,
        submittedOtpBuffer
      );

    if (!isOtpValid) {
      otpRecord.attempts += 1;

      await otpRecord.save();

      const remainingAttempts =
        MAX_OTP_ATTEMPTS - otpRecord.attempts;

      if (remainingAttempts <= 0) {
        await OtpVerification.deleteOne({
          _id: otpRecord._id
        });
      }

      return res.status(400).json({
        success: false,
        message: remainingAttempts > 0
          ? `Incorrect OTP. ${remainingAttempts} attempts remaining.`
          : 'Maximum OTP attempts exceeded. Please request a new OTP.',
        remainingAttempts: Math.max(0, remainingAttempts)
      });
    }

    // Create one-time verification proof
    const verificationToken = generateVerificationToken();

    const verificationTokenHash = hashValue(
      verificationToken
    );

    const now = new Date();

    const verificationExpiresAt = new Date(
      now.getTime() +
      VERIFICATION_EXPIRY_MINUTES * 60 * 1000
    );

    otpRecord.verifiedAt = now;
    otpRecord.verificationTokenHash = verificationTokenHash;
    otpRecord.verificationExpiresAt = verificationExpiresAt;

    await otpRecord.save();

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully.',
      verificationToken,
      verificationExpiresIn:
        VERIFICATION_EXPIRY_MINUTES * 60
    });

  } catch (error) {
    console.error('Verify OTP error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify OTP. Please try again.'
    });
  }
};

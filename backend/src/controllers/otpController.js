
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

const hashValue = (value) =>
  crypto.createHash('sha256').update(value).digest('hex');

const generateOtp = () =>
  crypto.randomInt(100000, 1000000).toString();

const generateVerificationToken = () =>
  crypto.randomBytes(32).toString('hex');

const normalizeEmail = (email) =>
  typeof email === 'string' ? email.trim().toLowerCase() : '';

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const sendGenericForgotPasswordResponse = (res) =>
  res.status(200).json({
    success: true,
    message: 'If an account exists with this email, an OTP will be sent.'
  });

// SEND OTP
exports.sendOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { purpose } = req.body;

    if (!email || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP purpose are required.'
      });
    }

    if (!isValidEmail(email)) {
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

    const existingUser = await User.findOne({ email })
      .select('_id email role status');

    // Registration email must be unique.
    if (
      existingUser &&
      ['patient_registration', 'pharmacy_registration'].includes(purpose)
    ) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Do not reveal whether an account exists.
    if (purpose === 'forgot_password' && !existingUser) {
      return sendGenericForgotPasswordResponse(res);
    }

    const now = new Date();

    let otpRecord = await OtpVerification.findOne({
      email,
      purpose
    });

    // Keep an unexpired verification proof valid.
    if (
      otpRecord?.verifiedAt &&
      otpRecord.verificationExpiresAt &&
      otpRecord.verificationExpiresAt > now
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified. Please continue.'
      });
    }

    // Enforce resend cooldown.
    if (otpRecord?.lastSentAt) {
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

    const subject =
      purpose === 'forgot_password'
        ? 'MediFind Nepal - Password Reset OTP'
        : 'MediFind Nepal - Email Verification OTP';

    const description =
      purpose === 'forgot_password'
        ? 'Use this OTP to verify your identity and reset your password.'
        : 'Use this OTP to verify your email address during registration.';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>MediFind Nepal</h2>
        <p>Hello,</p>
        <p>${description}</p>
        <h1 style="letter-spacing: 8px; color: #2563eb;">
          ${otp}
        </h1>
        <p>This OTP expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
        <p>Do not share this OTP with anyone.</p>
        <p>If you did not request this OTP, please ignore this email.</p>
        <p>Regards,<br />MediFind Nepal Team</p>
      </div>
    `;

    // Send email before replacing the previous OTP record.
    // If sending fails, the previous record remains unchanged.
    try {
      await sendEmail({
        to: email,
        subject,
        html
      });
    } catch (emailError) {
      console.error('OTP email sending failed:', emailError.message);

      if (purpose === 'forgot_password') {
        return sendGenericForgotPasswordResponse(res);
      }

      return res.status(500).json({
        success: false,
        message: 'Unable to send OTP. Please try again.'
      });
    }

    const otpData = {
      email,
      purpose,
      otpHash,
      expiresAt,
      attempts: 0,
      lastSentAt: now,
      verifiedAt: null,
      verificationTokenHash: null,
      verificationExpiresAt: null
    };

    if (otpRecord) {
      Object.assign(otpRecord, otpData);
      await otpRecord.save();
    } else {
      await OtpVerification.create(otpData);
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

// VERIFY OTP
exports.verifyOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { otp, purpose } = req.body;

    if (!email || !otp || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Email, OTP and purpose are required.'
      });
    }

    if (!isValidEmail(email) || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email and six-digit OTP.'
      });
    }

    if (!ALLOWED_PURPOSES.includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP purpose.'
      });
    }

    const otpRecord = await OtpVerification.findOne({
      email,
      purpose
    }).select('+otpHash +verificationTokenHash');

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'OTP not found. Please request a new OTP.'
      });
    }

    if (otpRecord.verifiedAt) {
      return res.status(400).json({
        success: false,
        message: 'This OTP has already been used.'
      });
    }

    const now = new Date();

    if (otpRecord.expiresAt <= now) {
      await OtpVerification.deleteOne({ _id: otpRecord._id });

      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new OTP.'
      });
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await OtpVerification.deleteOne({ _id: otpRecord._id });

      return res.status(429).json({
        success: false,
        message: 'Maximum OTP attempts exceeded. Please request a new OTP.'
      });
    }

    const submittedOtpHash = hashValue(String(otp));

    const storedBuffer = Buffer.from(otpRecord.otpHash, 'hex');
    const submittedBuffer = Buffer.from(submittedOtpHash, 'hex');

    const isOtpValid =
      storedBuffer.length === submittedBuffer.length &&
      crypto.timingSafeEqual(storedBuffer, submittedBuffer);

    if (!isOtpValid) {
      // Atomic increment prevents concurrent requests from
      // overwriting each other's attempt count.
      const updatedRecord = await OtpVerification.findOneAndUpdate(
        {
          _id: otpRecord._id,
          verifiedAt: null,
          attempts: { $lt: MAX_OTP_ATTEMPTS },
          expiresAt: { $gt: now }
        },
        {
          $inc: { attempts: 1 }
        },
        { new: true }
      );

      if (!updatedRecord) {
        return res.status(429).json({
          success: false,
          message: 'OTP is no longer valid. Please request a new OTP.'
        });
      }

      const remainingAttempts =
        MAX_OTP_ATTEMPTS - updatedRecord.attempts;

      if (remainingAttempts <= 0) {
        await OtpVerification.deleteOne({
          _id: updatedRecord._id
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

    const verificationToken = generateVerificationToken();
    const verificationTokenHash = hashValue(verificationToken);

    const verificationExpiresAt = new Date(
      now.getTime() + VERIFICATION_EXPIRY_MINUTES * 60 * 1000
    );

    // Atomically claim the OTP so it cannot be verified twice.
    // Extend expiresAt because the model has a TTL index on this field.
    const verifiedRecord = await OtpVerification.findOneAndUpdate(
      {
        _id: otpRecord._id,
        verifiedAt: null,
        attempts: { $lt: MAX_OTP_ATTEMPTS },
        expiresAt: { $gt: now },
        otpHash: submittedOtpHash
      },
      {
        $set: {
          verifiedAt: now,
          verificationTokenHash,
          verificationExpiresAt,
          expiresAt: verificationExpiresAt
        }
      },
      { new: true }
    );

    if (!verifiedRecord) {
      return res.status(400).json({
        success: false,
        message: 'OTP is no longer valid. Please request a new OTP.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully.',
      verificationToken,
      verificationExpiresIn: VERIFICATION_EXPIRY_MINUTES * 60
    });

  } catch (error) {
    console.error('Verify OTP error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify OTP. Please try again.'
    });
  }
};

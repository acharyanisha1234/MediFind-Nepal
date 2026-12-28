
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#0B6E5B] focus:ring-1 focus:ring-[#0B6E5B]';

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => {
      setCooldown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendOtp = async (e) => {
    if (e) e.preventDefault();

    setError('');
    setMessage('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/forgot-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase()
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to send verification code.'
        );
      }

      setStep(2);
      setCooldown(result.cooldownSeconds || 60);
      setMessage(
        result.message ||
        'If an account exists with this email, a verification code has been sent.'
      );
    } catch (err) {
      setError(err.message || 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/verify-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            otp,
            purpose: 'forgot_password'
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'OTP verification failed.'
        );
      }

      const token =
        result.verificationToken ||
        result.data?.verificationToken;

      if (!token) {
        throw new Error(
          'Verification token was not returned by the server.'
        );
      }

      setVerificationToken(token);
      setStep(3);
      setMessage('Email verified successfully. You can now reset your password.');
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!verificationToken) {
      setError('Please verify your email before resetting your password.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/reset-password`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            verificationToken,
            newPassword,
            confirmPassword
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Password reset failed.'
        );
      }

      setMessage(
        result.message ||
        'Your password has been reset successfully.'
      );

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1500);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4FAF8]">
      {/* Navbar */}
      <nav className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4 md:px-12">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-bold text-[#0B6E5B]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
            +
          </span>
          MediFind Nepal
        </Link>

        <Link
          to="/login"
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-[#0B6E5B] hover:bg-[#F0FAF7]"
        >
          Login
        </Link>
      </nav>

      {/* Main Content */}
      <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F0FAF7] text-2xl text-[#0B6E5B]">
              {step === 1 ? '✉' : step === 2 ? '✓' : '🔒'}
            </div>

            <h1 className="text-2xl font-bold text-[#0F2E3D]">
              {step === 1 && 'Forgot Password?'}
              {step === 2 && 'Verify Your Email'}
              {step === 3 && 'Create New Password'}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              {step === 1 &&
                'Enter your registered email address. We will send you a verification code.'}

              {step === 2 &&
                `Enter the 6-digit verification code sent to ${email}.`}

              {step === 3 &&
                'Your email has been verified. Create a new password for your account.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {/* Step 1: Email */}
          {step === 1 && (
            <form onSubmit={sendOtp} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  autoComplete="email"
                  className={inputClass}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Verification Code'}
              </button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <form onSubmit={verifyOtp} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  6-Digit Verification Code
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="Enter OTP"
                  className={`${inputClass} text-center text-lg tracking-[0.5em]`}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <div className="text-center text-sm text-gray-500">
                Didn't receive the code?{' '}

                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={loading || cooldown > 0}
                  className="font-semibold text-[#0B6E5B] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : 'Resend OTP'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp('');
                  setError('');
                  setMessage('');
                }}
                className="w-full text-sm font-medium text-gray-500 hover:text-[#0B6E5B]"
              >
                Change email address
              </button>
            </form>
          )}

          {/* Step 3: New Password */}
          {step === 3 && (
            <form onSubmit={resetPassword} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  New Password
                </label>

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  minLength={8}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Confirm New Password
                </label>

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  minLength={8}
                  className={inputClass}
                  required
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="h-4 w-4 accent-[#0B6E5B]"
                />
                Show passwords
              </label>

              <p className="text-xs text-gray-500">
                Password must contain at least 8 characters.
              </p>

              <button
                type="submit"
                disabled={loading || !verificationToken}
                className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-gray-600">
            Remember your password?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#0B6E5B] hover:underline"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

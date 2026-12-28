
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Register = () => {
  const [selectedRole, setSelectedRole] = useState('');
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [otp, setOtp] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [patientData, setPatientData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [pharmacyData, setPharmacyData] = useState({
    ownerName: '',
    pharmacyName: '',
    email: '',
    phone: '',
    address: '',
    registrationNumber: '',
    password: '',
    confirmPassword: ''
  });

  const [documents, setDocuments] = useState({
    pharmacyLicense: null,
    pharmacistCertificate: null,
    ownerIdentity: null
  });

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#0B6E5B] focus:ring-1 focus:ring-[#0B6E5B]';

  // OTP resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => {
      setCooldown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  // Get current registration email
  const getCurrentEmail = () => {
    return selectedRole === 'patient'
      ? patientData.email.trim().toLowerCase()
      : pharmacyData.email.trim().toLowerCase();
  };

  // Get OTP purpose based on selected account type
  const getOtpPurpose = () => {
    return selectedRole === 'patient'
      ? 'patient_registration'
      : 'pharmacy_registration';
  };

  // Reset OTP state when email changes
  const resetOtpVerification = () => {
    setOtp('');
    setVerificationToken('');
    setOtpSent(false);
    setEmailVerified(false);
    setCooldown(0);
    setError('');
    setMessage('');
  };

  const handlePatientChange = (e) => {
    const { name, value } = e.target;

    setPatientData((previous) => ({
      ...previous,
      [name]: value
    }));

    if (name === 'email') {
      resetOtpVerification();
    }
  };

  const handlePharmacyChange = (e) => {
    const { name, value } = e.target;

    setPharmacyData((previous) => ({
      ...previous,
      [name]: value
    }));

    if (name === 'email') {
      resetOtpVerification();
    }
  };

  const handleDocumentChange = (e) => {
    setDocuments((previous) => ({
      ...previous,
      [e.target.name]: e.target.files[0] || null
    }));
  };

  // Send registration OTP
  const handleSendOtp = async () => {
    setError('');
    setMessage('');

    const email = getCurrentEmail();

    if (!email) {
      setError('Please enter your email address first.');
      return;
    }

    if (cooldown > 0) {
      return;
    }

    setOtpLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/send-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            purpose: getOtpPurpose()
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to send verification code.'
        );
      }

      setOtpSent(true);
      setOtp('');
      setVerificationToken('');
      setEmailVerified(false);
      setCooldown(result.cooldownSeconds || 60);

      setMessage(
        result.message ||
        'Verification code sent successfully. Please check your email.'
      );
    } catch (err) {
      setError(err.message || 'Unable to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  // Verify registration OTP
  const handleVerifyOtp = async () => {
    setError('');
    setMessage('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    const email = getCurrentEmail();

    setOtpLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/verify-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            otp,
            purpose: getOtpPurpose()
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
      setEmailVerified(true);
      setMessage('Email verified successfully.');
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setOtpLoading(false);
    }
  };

  // Validate password fields
  const validatePasswords = (password, confirmPassword) => {
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }

    return true;
  };

  // Patient Registration
  const handlePatientRegister = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    if (!emailVerified || !verificationToken) {
      setError('Please verify your email before registering.');
      return;
    }

    if (
      !validatePasswords(
        patientData.password,
        patientData.confirmPassword
      )
    ) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: patientData.name.trim(),
            email: patientData.email.trim().toLowerCase(),
            phone: patientData.phone.trim(),
            password: patientData.password,
            verificationToken
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Patient registration failed.'
        );
      }

      setMessage(
        'Patient registration successful. You can now log in.'
      );

      setPatientData({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
      });

      resetOtpVerification();
    } catch (err) {
      setError(err.message || 'Patient registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Pharmacy Registration
  const handlePharmacyRegister = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    if (!emailVerified || !verificationToken) {
      setError('Please verify your email before submitting your application.');
      return;
    }

    if (
      !validatePasswords(
        pharmacyData.password,
        pharmacyData.confirmPassword
      )
    ) {
      return;
    }

    if (
      !documents.pharmacyLicense ||
      !documents.pharmacistCertificate
    ) {
      setError(
        'Pharmacy license and pharmacist certificate are required.'
      );
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      Object.entries(pharmacyData).forEach(([key, value]) => {
        formData.append(key, value);
      });

      formData.append('verificationToken', verificationToken);

      formData.append(
        'pharmacyLicense',
        documents.pharmacyLicense
      );

      formData.append(
        'pharmacistCertificate',
        documents.pharmacistCertificate
      );

      // Owner identity is optional
      if (documents.ownerIdentity) {
        formData.append(
          'ownerIdentity',
          documents.ownerIdentity
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/pharmacy/register`,
        {
          method: 'POST',
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Pharmacy registration failed.'
        );
      }

      setMessage(
        'Pharmacy application submitted successfully. Please wait for admin verification.'
      );

      setPharmacyData({
        ownerName: '',
        pharmacyName: '',
        email: '',
        phone: '',
        address: '',
        registrationNumber: '',
        password: '',
        confirmPassword: ''
      });

      setDocuments({
        pharmacyLicense: null,
        pharmacistCertificate: null,
        ownerIdentity: null
      });

      resetOtpVerification();

      e.target.reset();
    } catch (err) {
      setError(err.message || 'Pharmacy registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // Change selected account type
  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setShowRegistrationForm(false);
    setError('');
    setMessage('');
    resetOtpVerification();
  };

  // Change email after OTP has been sent
  const handleChangeEmail = () => {
    resetOtpVerification();
  };

  return (
    <div className="min-h-screen bg-[#F4FAF8]">

      {/* Top Navbar */}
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

        <div className="hidden items-center gap-6 text-sm font-medium text-gray-700 md:flex">
          <Link to="/" className="hover:text-[#0B6E5B]">
            Home
          </Link>

          <Link to="/find-medicines" className="hover:text-[#0B6E5B]">
            Find Medicines
          </Link>

          <Link to="/upload-prescription" className="hover:text-[#0B6E5B]">
            Upload Prescription
          </Link>

          <Link to="/healthcare-directory" className="hover:text-[#0B6E5B]">
            Healthcare Directory
          </Link>

          <a href="#about" className="hover:text-[#0B6E5B]">
            About Us
          </a>

          <a href="#contact" className="hover:text-[#0B6E5B]">
            Contact
          </a>
        </div>

        <Link
          to="/login"
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-[#0B6E5B] hover:bg-[#F0FAF7]"
        >
          Login
        </Link>
      </nav>

      {/* Registration Section */}
      <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">

          {/* Left Information Panel */}
          <div className="hidden flex-col justify-between bg-[#0C2D3E] p-10 text-white md:flex">
            <div>
              <div className="mb-8 flex items-center gap-2 text-lg font-bold">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B]">
                  +
                </span>
                MediFind <span className="text-[#4FD1C5]">Nepal</span>
              </div>

              <h2 className="mb-4 text-2xl font-bold leading-snug">
                Get started with smarter medicine discovery.
              </h2>

              <p className="text-sm leading-relaxed text-gray-300">
                Create your account to access medicine information,
                prescription services and pharmacy facilities.
              </p>

              <div className="mt-8 space-y-5 text-sm text-gray-300">
                <div className="flex items-start gap-3">
                  <span className="text-lg text-[#4FD1C5]">✓</span>
                  <p>Find medicines and explore pharmacy availability.</p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-lg text-[#4FD1C5]">✓</span>
                  <p>Manage your account securely.</p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-lg text-[#4FD1C5]">✓</span>
                  <p>Connect with the MediFind Nepal platform.</p>
                </div>
              </div>
            </div>

            <p className="mt-10 text-xs text-gray-400">
              Your information is handled securely.
            </p>
          </div>

          {/* Right Registration Panel */}
          <div className="p-6 sm:p-8 md:p-10">

            <div className="mb-6">
              <h1 className="mb-1 text-2xl font-bold text-[#0F2E3D]">
                Create an account
              </h1>

              <p className="text-sm text-gray-500">
                Register to get started with MediFind Nepal.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Success Message */}
            {message && (
              <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {message}

                {message.includes('successful') && (
                  <div className="mt-2">
                    <Link
                      to="/login"
                      className="font-semibold underline"
                    >
                      Go to Login
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Account Type Selection */}
            {!showRegistrationForm && (
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-gray-700">
                  Select your account type
                </h2>

                <button
                  type="button"
                  onClick={() => handleRoleChange('patient')}
                  className={`w-full rounded-xl border p-5 text-left transition ${
                    selectedRole === 'patient'
                      ? 'border-[#0B6E5B] bg-[#F0FAF7]'
                      : 'border-gray-200 hover:border-[#0B6E5B]'
                  }`}
                >
                  <h3 className="font-semibold text-[#0F2E3D]">
                    Patient
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Find medicines and compare pharmacy availability.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange('pharmacy')}
                  className={`w-full rounded-xl border p-5 text-left transition ${
                    selectedRole === 'pharmacy'
                      ? 'border-[#0B6E5B] bg-[#F0FAF7]'
                      : 'border-gray-200 hover:border-[#0B6E5B]'
                  }`}
                >
                  <h3 className="font-semibold text-[#0F2E3D]">
                    Pharmacy / Pharmacist
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Register your pharmacy for admin verification.
                  </p>
                </button>

                <button
                  type="button"
                  disabled={!selectedRole}
                  onClick={() => {
                    setError('');
                    setMessage('');
                    setShowRegistrationForm(true);
                  }}
                  className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue
                </button>
              </div>
            )}

            {/* Patient Registration Form */}
            {showRegistrationForm && selectedRole === 'patient' && (
              <form
                onSubmit={handlePatientRegister}
                className="space-y-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowRegistrationForm(false);
                    setError('');
                    setMessage('');
                    resetOtpVerification();
                  }}
                  className="text-sm font-medium text-[#0B6E5B] hover:underline"
                >
                  ← Back to account selection
                </button>

                <h2 className="text-lg font-semibold text-[#0F2E3D]">
                  Patient Registration
                </h2>

                <input
                  type="text"
                  name="name"
                  value={patientData.name}
                  onChange={handlePatientChange}
                  placeholder="Full Name"
                  autoComplete="name"
                  className={inputClass}
                  required
                />

                <input
                  type="email"
                  name="email"
                  value={patientData.email}
                  onChange={handlePatientChange}
                  placeholder="Email Address"
                  autoComplete="email"
                  className={inputClass}
                  required
                  disabled={emailVerified}
                />

                {/* Patient Email OTP */}
                {!emailVerified && (
                  <>
                    {!otpSent ? (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpLoading || !patientData.email.trim()}
                        className="w-full rounded-lg border border-[#0B6E5B] py-3 text-sm font-semibold text-[#0B6E5B] hover:bg-[#F0FAF7] disabled:opacity-50"
                      >
                        {otpLoading ? 'Sending OTP...' : 'Send Email Verification OTP'}
                      </button>
                    ) : (
                      <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Enter 6-digit OTP
                        </label>

                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otp}
                          onChange={(e) =>
                            setOtp(
                              e.target.value.replace(/\D/g, '').slice(0, 6)
                            )
                          }
                          placeholder="Enter OTP"
                          className={`${inputClass} text-center tracking-[0.4em]`}
                        />

                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          disabled={otpLoading || otp.length !== 6}
                          className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          {otpLoading ? 'Verifying...' : 'Verify OTP'}
                        </button>

                        <div className="flex items-center justify-between text-xs">
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={otpLoading || cooldown > 0}
                            className="font-medium text-[#0B6E5B] disabled:opacity-50"
                          >
                            {cooldown > 0
                              ? `Resend OTP in ${cooldown}s`
                              : 'Resend OTP'}
                          </button>

                          <button
                            type="button"
                            onClick={handleChangeEmail}
                            className="text-gray-500 hover:text-[#0B6E5B]"
                          >
                            Change email
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {emailVerified && (
                  <div className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
                    ✓ Email verified successfully.
                  </div>
                )}

                <input
                  type="tel"
                  name="phone"
                  value={patientData.phone}
                  onChange={handlePatientChange}
                  placeholder="Phone Number (e.g. 98XXXXXXXX)"
                  autoComplete="tel"
                  className={inputClass}
                  required
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={patientData.password}
                  onChange={handlePatientChange}
                  placeholder="Create Password (minimum 8 characters)"
                  autoComplete="new-password"
                  className={inputClass}
                  minLength={8}
                  required
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={patientData.confirmPassword}
                  onChange={handlePatientChange}
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                  className={inputClass}
                  minLength={8}
                  required
                />

                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="h-4 w-4 accent-[#0B6E5B]"
                  />
                  Show passwords
                </label>

                <button
                  type="submit"
                  disabled={loading || !emailVerified || !verificationToken}
                  className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Registering...' : 'Create Patient Account'}
                </button>
              </form>
            )}

            {/* Pharmacy Registration Form */}
            {showRegistrationForm && selectedRole === 'pharmacy' && (
              <form
                onSubmit={handlePharmacyRegister}
                className="space-y-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowRegistrationForm(false);
                    setError('');
                    setMessage('');
                    resetOtpVerification();
                  }}
                  className="text-sm font-medium text-[#0B6E5B] hover:underline"
                >
                  ← Back to account selection
                </button>

                <h2 className="text-lg font-semibold text-[#0F2E3D]">
                  Pharmacy Registration
                </h2>

                <p className="text-sm text-gray-500">
                  Enter your pharmacy details and upload the required documents.
                </p>

                <input
                  type="text"
                  name="ownerName"
                  value={pharmacyData.ownerName}
                  onChange={handlePharmacyChange}
                  placeholder="Pharmacist / Owner Name"
                  autoComplete="name"
                  className={inputClass}
                  required
                />

                <input
                  type="text"
                  name="pharmacyName"
                  value={pharmacyData.pharmacyName}
                  onChange={handlePharmacyChange}
                  placeholder="Pharmacy Name"
                  className={inputClass}
                  required
                />

                <input
                  type="email"
                  name="email"
                  value={pharmacyData.email}
                  onChange={handlePharmacyChange}
                  placeholder="Email Address"
                  autoComplete="email"
                  className={inputClass}
                  required
                  disabled={emailVerified}
                />

                {/* Pharmacy Email OTP */}
                {!emailVerified && (
                  <>
                    {!otpSent ? (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpLoading || !pharmacyData.email.trim()}
                        className="w-full rounded-lg border border-[#0B6E5B] py-3 text-sm font-semibold text-[#0B6E5B] hover:bg-[#F0FAF7] disabled:opacity-50"
                      >
                        {otpLoading ? 'Sending OTP...' : 'Send Email Verification OTP'}
                      </button>
                    ) : (
                      <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Enter 6-digit OTP
                        </label>

                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otp}
                          onChange={(e) =>
                            setOtp(
                              e.target.value.replace(/\D/g, '').slice(0, 6)
                            )
                          }
                          placeholder="Enter OTP"
                          className={`${inputClass} text-center tracking-[0.4em]`}
                        />

                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          disabled={otpLoading || otp.length !== 6}
                          className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          {otpLoading ? 'Verifying...' : 'Verify OTP'}
                        </button>

                        <div className="flex items-center justify-between text-xs">
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={otpLoading || cooldown > 0}
                            className="font-medium text-[#0B6E5B] disabled:opacity-50"
                          >
                            {cooldown > 0
                              ? `Resend OTP in ${cooldown}s`
                              : 'Resend OTP'}
                          </button>

                          <button
                            type="button"
                            onClick={handleChangeEmail}
                            className="text-gray-500 hover:text-[#0B6E5B]"
                          >
                            Change email
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {emailVerified && (
                  <div className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
                    ✓ Email verified successfully.
                  </div>
                )}

                <input
                  type="tel"
                  name="phone"
                  value={pharmacyData.phone}
                  onChange={handlePharmacyChange}
                  placeholder="Phone Number"
                  autoComplete="tel"
                  className={inputClass}
                  required
                />

                <textarea
                  name="address"
                  value={pharmacyData.address}
                  onChange={handlePharmacyChange}
                  placeholder="Pharmacy Address"
                  className={inputClass}
                  rows={3}
                  required
                />

                <input
                  type="text"
                  name="registrationNumber"
                  value={pharmacyData.registrationNumber}
                  onChange={handlePharmacyChange}
                  placeholder="Pharmacy Registration Number"
                  className={inputClass}
                  required
                />

                {/* Required Documents */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Pharmacy License *
                  </label>

                  <input
                    type="file"
                    name="pharmacyLicense"
                    onChange={handleDocumentChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Pharmacist Certificate *
                  </label>

                  <input
                    type="file"
                    name="pharmacistCertificate"
                    onChange={handleDocumentChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Owner Identity Document (Optional)
                  </label>

                  <input
                    type="file"
                    name="ownerIdentity"
                    onChange={handleDocumentChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                  />
                </div>

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={pharmacyData.password}
                  onChange={handlePharmacyChange}
                  placeholder="Create Password (minimum 8 characters)"
                  autoComplete="new-password"
                  className={inputClass}
                  minLength={8}
                  required
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={pharmacyData.confirmPassword}
                  onChange={handlePharmacyChange}
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                  className={inputClass}
                  minLength={8}
                  required
                />

                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="h-4 w-4 accent-[#0B6E5B]"
                  />
                  Show passwords
                </label>

                <div className="rounded-lg bg-[#F0FAF7] p-3 text-sm text-[#0B6E5B]">
                  Your pharmacy application will remain pending until an
                  administrator verifies and approves your documents.
                </div>

                <button
                  type="submit"
                  disabled={loading || !emailVerified || !verificationToken}
                  className="w-full rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Pharmacy Application'}
                </button>
              </form>
            )}

            {/* Login Link */}
            <div className="mt-6 text-center text-xs text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#0B6E5B] hover:underline"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

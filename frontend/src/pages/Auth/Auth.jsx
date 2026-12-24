
import { useState } from 'react';
import { Link } from 'react-router-dom';

const Auth = ({ mode = 'login' }) => {
  const isLogin = mode === 'login';

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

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

  const handlePatientChange = (e) => {
    setPatientData({
      ...patientData,
      [e.target.name]: e.target.value
    });
  };

  const handlePharmacyChange = (e) => {
    setPharmacyData({
      ...pharmacyData,
      [e.target.name]: e.target.value
    });
  };

  const handleDocumentChange = (e) => {
    setDocuments({
      ...documents,
      [e.target.name]: e.target.files[0]
    });
  };

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B]';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4FAF8] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2 text-2xl font-bold text-[#0B6E5B]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
            +
          </span>
          MediFind Nepal
        </Link>

        <div className="mb-7 text-center">
          <h1 className="mb-2 text-2xl font-bold text-[#0F2E3D]">
            {isLogin ? 'Welcome Back' : 'Create Your Account'}
          </h1>

          <p className="text-sm text-gray-500">
            {isLogin
              ? 'Login to continue to MediFind Nepal.'
              : 'Register to get started with MediFind Nepal.'}
          </p>
        </div>

        {/* Login Form */}
        {isLogin && (
          <form className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-16`}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#0B6E5B]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-gray-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#0B6E5B]"
                />
                Remember me
              </label>

              <Link
                to="/forgot-password"
                className="font-medium text-[#0B6E5B] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#0B6E5B] py-3 font-semibold text-white hover:bg-[#095747]"
            >
              Login
            </button>
          </form>
        )}

        {/* Role Selection */}
        {!isLogin && !showRegistrationForm && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">
              Select your account type
            </h2>

            <button
              type="button"
              onClick={() => setSelectedRole('patient')}
              className={`w-full rounded-xl border p-5 text-left ${
                selectedRole === 'patient'
                  ? 'border-[#0B6E5B] bg-[#F0FAF7]'
                  : 'border-gray-200 hover:border-[#0B6E5B]'
              }`}
            >
              <h3 className="font-semibold text-[#0F2E3D]">Patient</h3>
              <p className="mt-1 text-sm text-gray-500">
                Find medicines and compare pharmacies.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('pharmacy')}
              className={`w-full rounded-xl border p-5 text-left ${
                selectedRole === 'pharmacy'
                  ? 'border-[#0B6E5B] bg-[#F0FAF7]'
                  : 'border-gray-200 hover:border-[#0B6E5B]'
              }`}
            >
              <h3 className="font-semibold text-[#0F2E3D]">
                Pharmacy / Pharmacist
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Register your pharmacy for verification.
              </p>
            </button>

            <button
              type="button"
              disabled={!selectedRole}
              onClick={() => setShowRegistrationForm(true)}
              className="w-full rounded-lg bg-[#0B6E5B] py-3 font-semibold text-white hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        )}

        {/* Patient Registration */}
        {!isLogin && showRegistrationForm && selectedRole === 'patient' && (
          <form className="space-y-4">
            <button
              type="button"
              onClick={() => setShowRegistrationForm(false)}
              className="text-sm font-medium text-[#0B6E5B]"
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
              className={inputClass}
              required
            />

            <input
              type="email"
              name="email"
              value={patientData.email}
              onChange={handlePatientChange}
              placeholder="Email Address"
              className={inputClass}
              required
            />

            <input
              type="tel"
              name="phone"
              value={patientData.phone}
              onChange={handlePatientChange}
              placeholder="Phone Number (Optional)"
              className={inputClass}
            />

            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={patientData.password}
              onChange={handlePatientChange}
              placeholder="Password"
              className={inputClass}
              required
            />

            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={patientData.confirmPassword}
              onChange={handlePatientChange}
              placeholder="Confirm Password"
              className={inputClass}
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
              className="w-full rounded-lg bg-[#0B6E5B] py-3 font-semibold text-white hover:bg-[#095747]"
            >
              Create Patient Account
            </button>
          </form>
        )}

        {/* Pharmacy Registration */}
        {!isLogin && showRegistrationForm && selectedRole === 'pharmacy' && (
          <form className="space-y-4">
            <button
              type="button"
              onClick={() => setShowRegistrationForm(false)}
              className="text-sm font-medium text-[#0B6E5B]"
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
              className={inputClass}
              required
            />

            <input
              type="tel"
              name="phone"
              value={pharmacyData.phone}
              onChange={handlePharmacyChange}
              placeholder="Phone Number"
              className={inputClass}
              required
            />

            <textarea
              name="address"
              value={pharmacyData.address}
              onChange={handlePharmacyChange}
              placeholder="Pharmacy Address"
              className={inputClass}
              rows="3"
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

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Pharmacy License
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
                Pharmacist Certificate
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
                Owner Identity Document
              </label>
              <input
                type="file"
                name="ownerIdentity"
                onChange={handleDocumentChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                required
              />
            </div>

            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={pharmacyData.password}
              onChange={handlePharmacyChange}
              placeholder="Create Password"
              className={inputClass}
              required
            />

            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={pharmacyData.confirmPassword}
              onChange={handlePharmacyChange}
              placeholder="Confirm Password"
              className={inputClass}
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
              className="w-full rounded-lg bg-[#0B6E5B] py-3 font-semibold text-white hover:bg-[#095747]"
            >
              Submit Pharmacy Application
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Link
            to={isLogin ? '/register' : '/login'}
            className="font-semibold text-[#0B6E5B] hover:underline"
          >
            {isLogin ? 'Register' : 'Login'}
          </Link>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-xs text-gray-500 hover:text-[#0B6E5B]"
          >
            ← Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
};

export const LoginPage = () => <Auth mode="login" />;
export const RegisterPage = () => <Auth mode="register" />;

export default Auth;

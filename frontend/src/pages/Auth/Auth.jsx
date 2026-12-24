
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

  const handlePatientChange = (e) => {
    setPatientData({
      ...patientData,
      [e.target.name]: e.target.value
    });
  };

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
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B]"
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
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-16 text-sm outline-none focus:border-[#0B6E5B]"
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

        {/* Registration */}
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

        {/* Patient Registration Form */}
        {!isLogin && showRegistrationForm && selectedRole === 'patient' && (
          <form className="space-y-4">
            <div className="mb-2">
              <button
                type="button"
                onClick={() => setShowRegistrationForm(false)}
                className="text-sm font-medium text-[#0B6E5B] hover:underline"
              >
                ← Back to account selection
              </button>

              <h2 className="mt-3 text-lg font-semibold text-[#0F2E3D]">
                Patient Registration
              </h2>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={patientData.name}
                onChange={handlePatientChange}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B]"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={patientData.email}
                onChange={handlePatientChange}
                placeholder="Enter your email"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B]"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                name="phone"
                value={patientData.phone}
                onChange={handlePatientChange}
                placeholder="Enter your phone number"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={patientData.password}
                onChange={handlePatientChange}
                placeholder="Create a password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B]"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={patientData.confirmPassword}
                onChange={handlePatientChange}
                placeholder="Confirm your password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B]"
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

            <button
              type="submit"
              className="w-full rounded-lg bg-[#0B6E5B] py-3 font-semibold text-white hover:bg-[#095747]"
            >
              Create Patient Account
            </button>
          </form>
        )}

        {!isLogin && showRegistrationForm && selectedRole === 'pharmacy' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setShowRegistrationForm(false)}
              className="text-sm font-medium text-[#0B6E5B] hover:underline"
            >
              ← Back to account selection
            </button>

            <p className="text-sm text-gray-600">
              Pharmacy registration form will be available in the next step.
            </p>
          </div>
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

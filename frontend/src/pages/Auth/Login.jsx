
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Preserve the page the user wanted to visit before login
  const redirectTo = location.state?.from || null;

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#0B6E5B] focus:ring-1 focus:ring-[#0B6E5B]';

  const handleLogin = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Login failed.');
      }

      const token = result.token || result.data?.token;
      const user = result.user || result.data?.user || result.data;
      const role = user?.role || result.role;

      if (!token || !role) {
        throw new Error('Login response is missing token or role.');
      }

      // Save authentication information
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);

      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberMe');
      }

      // Redirect according to account role
      if (role === 'patient') {
        navigate('/patient-dashboard', { replace: true });

      } else if (role === 'pharmacy' || role === 'pharmacist') {
        navigate('/pharmacy-dashboard', { replace: true });

      } else if (role === 'admin') {
        const requestedPath = redirectTo?.pathname;

        // Only allow internal admin routes
        if (requestedPath?.startsWith('/admin/')) {
          navigate(
            `${requestedPath}${redirectTo.search || ''}`,
            { replace: true }
          );
        } else {
          navigate('/admin-dashboard', { replace: true });
        }

      } else {
        // Remove invalid authentication data
        localStorage.removeItem('token');
        localStorage.removeItem('role');

        throw new Error('Unknown account role.');
      }

    } catch (err) {
      setError(err.message || 'Unable to login. Please try again.');

    } finally {
      setLoading(false);
    }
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
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
            </svg>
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

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-[#0B6E5B]"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-[#0B6E5B] px-5 py-2 text-sm font-medium text-white"
          >
            Register →
          </Link>
        </div>
      </nav>

      {/* Main Login Card */}
      <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-10">

        <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">

          {/* Left Panel */}
          <div className="hidden flex-col justify-between bg-[#0C2D3E] p-10 text-white md:flex">

            <div>
              <div className="mb-8 flex items-center gap-2 text-lg font-bold">

                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
                  </svg>
                </span>

                MediFind <span className="text-[#4FD1C5]">Nepal</span>
              </div>

              <h2 className="mb-4 text-2xl font-bold leading-snug">
                From prescription to pharmacy, with greater confidence.
              </h2>

              <p className="text-sm leading-relaxed text-gray-300">
                Securely access your patient or pharmacy dashboard to manage
                prescriptions and medicine availability.
              </p>
            </div>

            <div className="mt-10 flex items-center gap-2 text-xs text-gray-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 text-[#4FD1C5]"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>

              Your data is securely encrypted
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-8 md:p-10">

            <div className="mb-6">
              <h1 className="mb-1 text-2xl font-bold text-[#0F2E3D]">
                Welcome back
              </h1>

              <p className="text-sm text-gray-500">
                Sign in to your account to continue.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">

              {/* Email */}
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Email address
                </label>

                <input
                  type="email"
                  value={loginData.email}
                  onChange={(e) =>
                    setLoginData({
                      ...loginData,
                      email: e.target.value
                    })
                  }
                  placeholder="Enter your email"
                  className={inputClass}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        password: e.target.value
                      })
                    }
                    placeholder="Enter your password"
                    className={`${inputClass} pr-12`}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#0B6E5B]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me + Forgot Password */}
              <div className="flex items-center justify-between gap-3 text-xs">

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
                  Forgot password?
                </Link>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B6E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

            </form>

            {/* Register Link */}
            <div className="mt-5 text-center text-xs text-gray-600">
              Don't have an account?{' '}

              <Link
                to="/register"
                className="font-semibold text-[#0B6E5B] hover:underline"
              >
                Register
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

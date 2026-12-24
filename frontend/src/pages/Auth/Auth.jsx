
import { Link } from 'react-router-dom';

const Auth = ({ mode = 'login' }) => {
  const isLogin = mode === 'login';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4FAF8] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        {/* Logo */}
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2 text-2xl font-bold text-[#0B6E5B]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
            +
          </span>
          MediFind Nepal
        </Link>

        {/* Heading */}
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

        {isLogin && (
          <form className="space-y-5">
            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#0B6E5B] focus:ring-2 focus:ring-[#0B6E5B]/10"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#0B6E5B] focus:ring-2 focus:ring-[#0B6E5B]/10"
                required
              />
            </div>

            {/* Remember me and Forgot password */}
            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex items-center gap-2 text-gray-600">
                <input
                  type="checkbox"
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

            {/* Login Button */}
            <button
              type="submit"
              className="w-full rounded-lg bg-[#0B6E5B] py-3 font-semibold text-white transition hover:bg-[#095747]"
            >
              Login
            </button>
          </form>
        )}

        {/* Register/Login Link */}
        <div className="mt-6 text-center text-sm text-gray-600">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}

          <Link
            to={isLogin ? '/register' : '/login'}
            className="font-semibold text-[#0B6E5B] hover:underline"
          >
            {isLogin ? 'Register' : 'Login'}
          </Link>
        </div>

        {/* Back to Home */}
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

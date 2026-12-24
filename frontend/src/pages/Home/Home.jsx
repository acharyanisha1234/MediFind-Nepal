
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen bg-white">

      {/* Navigation Bar */}
      <nav className="flex items-center justify-between px-6 py-5 shadow-sm md:px-12">

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-bold text-teal-700"
        >
          MediFind Nepal
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-8 md:flex">
          <Link to="/" className="text-gray-700 hover:text-teal-700">
            Home
          </Link>

          <a href="#about" className="text-gray-700 hover:text-teal-700">
            About
          </a>

          <a href="#contact" className="text-gray-700 hover:text-teal-700">
            Contact
          </a>
        </div>

        {/* Authentication Buttons */}
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-lg border border-teal-700 px-5 py-2 text-teal-700 transition hover:bg-teal-50"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-teal-700 px-5 py-2 text-white transition hover:bg-teal-800"
          >
            Register
          </Link>
        </div>

      </nav>

    </div>
  );
};

export default Home;

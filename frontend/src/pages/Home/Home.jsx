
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

{/* Hero Section */}
<section className="mx-auto flex max-w-7xl flex-col items-center gap-12 px-6 py-20 md:flex-row md:px-12 md:py-28">

  <div className="flex-1">
    <p className="mb-4 font-semibold tracking-wide text-teal-700">
      YOUR SMART MEDICINE FINDER
    </p>

    <h1 className="mb-6 text-4xl font-bold leading-tight text-gray-900 md:text-5xl">
      Find Your Medicines
      <span className="text-teal-700"> Easily </span>
      Across Nepal
    </h1>

    <p className="mb-8 max-w-xl text-lg leading-8 text-gray-600">
      MediFind Nepal helps patients discover prescribed medicines,
      compare pharmacy availability and find relevant medicine
      information in one place.
    </p>

    <Link
      to="/login"
      className="inline-block rounded-lg bg-teal-700 px-7 py-3 font-semibold text-white transition hover:bg-teal-800"
    >
      Get Started
    </Link>
  </div>

  <div className="flex-1">
    <img
      src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900"
      alt="Medicines and healthcare"
      className="w-full rounded-2xl object-cover shadow-lg"
      loading="eager"
    />
  </div>

</section>
{/* About Section */}
<section
  id="about"
  className="bg-gray-50 px-6 py-20 text-center md:px-12"
>
  <h2 className="mb-5 text-3xl font-bold text-gray-900">
    About MediFind Nepal
  </h2>

  <p className="mx-auto max-w-3xl leading-8 text-gray-600">
    MediFind Nepal is a web-based platform designed to make
    prescription medicine discovery easier by connecting patients
    with pharmacy medicine availability.
  </p>
</section>

{/* Footer Section */}
<footer
  id="contact"
  className="bg-teal-900 px-6 py-10 text-center text-white md:px-12"
>
  <h3 className="mb-3 text-2xl font-bold">
    MediFind Nepal
  </h3>

  <p className="mx-auto max-w-xl text-sm leading-7 text-teal-100">
    Making prescription medicine discovery easier by connecting
    patients with pharmacy availability across Nepal.
  </p>

  <div className="mt-6 flex justify-center gap-6 text-sm">
    <Link to="/" className="hover:text-teal-200">
      Home
    </Link>

    <a href="#about" className="hover:text-teal-200">
      About
    </a>

    <a href="#contact" className="hover:text-teal-200">
      Contact
    </a>
  </div>

  <div className="mt-8 border-t border-teal-700 pt-5">
    <p className="text-xs text-teal-200">
      © {new Date().getFullYear()} MediFind Nepal. All rights reserved.
    </p>
  </div>
</footer>

    </div>
  );
};

export default Home;

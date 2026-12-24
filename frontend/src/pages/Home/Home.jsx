import { Link, useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  // Check if user is authenticated (checks localStorage token)
  // Adjust the key name based on your backend login logic (e.g., 'token', 'authToken')
  const isAuthenticated = () => {
    return !!localStorage.getItem('token');
  };

  // Handler for Upload Prescription button with Auth Guard
  const handleUploadPrescription = () => {
    if (!isAuthenticated()) {
      // If not logged in, redirect to login page with a message
      navigate('/login', {
        state: { message: 'Please login or register to upload a prescription.' },
      });
    } else {
      // If logged in, proceed to upload prescription page
      navigate('/upload-prescription');
    }
  };

  return (
    <div className="min-h-screen bg-white">

      {/* Navigation Bar */}
      <nav className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4 md:px-12">
        {/* Logo with proper medical cross SVG icon */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-[#0B6E5B]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
            {/* Medical Cross SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
              <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
            </svg>
          </span>
          MediFind Nepal
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-6 text-sm font-medium text-gray-700 md:flex">
          <Link to="/" className="border-b-2 border-[#0B6E5B] pb-1 text-[#0B6E5B]">
            Home
          </Link>
          <Link to="/find-medicines" className="hover:text-[#0B6E5B]">
            Find Medicines
          </Link>
          {/* Upload Prescription link - also guarded */}
          <button
            onClick={handleUploadPrescription}
            className="cursor-pointer border-none bg-transparent p-0 hover:text-[#0B6E5B]"
          >
            Upload Prescription
          </button>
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

        {/* Authentication Buttons */}
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="flex items-center gap-1 rounded-lg bg-[#0B6E5B] px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
          >
            Register
            {/* Arrow Right SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M5 12h14" />
              <path d="M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto flex max-w-7xl flex-col items-center gap-12 bg-[#F4FAF8] px-6 py-16 md:flex-row md:px-12 md:py-24">

        {/* Left Content */}
        <div className="flex-1">
          {/* Badge - Healthcare Navigation (using basic hospital SVG icon as optional feature) */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-[#0B6E5B]">
            {/* Basic Hospital / Medical Building SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
              <path d="M3 21h18" />
              <path d="M5 21V7l7-4 7 4v14" />
              <path d="M12 9v6" />
              <path d="M9 12h6" />
            </svg>
            HEALTHCARE NAVIGATION FOR NEPAL
          </div>

          <h1 className="mb-6 text-4xl font-bold leading-tight text-[#0F2E3D] md:text-5xl lg:text-6xl">
            Find the Right
            <br />
            Medicine, With
            <br />
            <span className="text-[#0B6E5B]">Greater Confidence.</span>
          </h1>

          <p className="mb-8 max-w-xl text-base leading-7 text-gray-600">
            Turn your prescription into a clear, reviewable medicine list.
            Compare pharmacy prices and availability, and request a
            reservation — all in one place.
          </p>

          {/* Action Buttons */}
          <div className="mb-6 flex flex-wrap gap-4">
            {/* Upload Prescription Button - Guarded by Auth */}
            <button
              onClick={handleUploadPrescription}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0B6E5B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              {/* Upload SVG */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Upload Prescription
            </button>

            <Link
              to="/find-medicines"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              {/* Search SVG */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              Find Medicines
            </Link>
          </div>

          {/* Search Bar */}
          <div className="flex max-w-xl items-center rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm">
            {/* Search Icon SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2 h-4 w-4 text-gray-400">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search by medicine, brand or generic name"
              className="w-full border-none bg-transparent px-3 py-2 text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
            <button className="flex items-center gap-2 rounded-md bg-[#0B6E5B] px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800">
              Search
              {/* Arrow Right SVG */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M5 12h14" />
                <path d="M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Right Image Content */}
        <div className="relative flex-1">
          <img
            src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900"
            alt="Pharmacist reviewing prescription"
            className="w-full rounded-2xl object-cover shadow-lg"
            loading="eager"
          />

          {/* Floating Badge on Image */}
          <div className="absolute -bottom-4 right-4 flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-lg md:right-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-[#0B6E5B]">
              {/* Shield Check SVG */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900">Pharmacist-led review</p>
              <p className="text-[11px] text-gray-500">People, not OCR, verify unclear details.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Trust Bar / Features */}
      <div className="border-b border-gray-100 bg-white px-6 py-6 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-8 text-xs font-medium text-gray-600 md:justify-between">
          <div className="flex items-center gap-2">
            {/* Shield SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#0B6E5B]">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Patient privacy first
          </div>
          <div className="flex items-center gap-2">
            {/* Check SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#0B6E5B]">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Human-reviewed workflow
          </div>
          <div className="flex items-center gap-2">
            {/* Map Pin SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#0B6E5B]">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Designed for Nepal
          </div>
          <div className="flex items-center gap-2">
            {/* Academic / Book SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#0B6E5B]">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            Academic prototype
          </div>
        </div>
      </div>

      {/* About Section - Unchanged from original */}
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

      {/* Footer Section - Unchanged from original */}
      <footer
        id="contact"
        className="bg-[#083B34] px-6 py-10 text-center text-white md:px-12"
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
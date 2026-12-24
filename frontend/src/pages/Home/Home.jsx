import { Link, useNavigate } from 'react-router-dom';

const Home = () => {
  // Used to redirect the user to different pages
  const navigate = useNavigate();

  // This checks if the user is logged in or not by looking for a token in localStorage
  const isAuthenticated = () => {
    return !!localStorage.getItem('token');
  };

  // This gets the user's role (patient or pharmacy) from localStorage after login
  const getUserRole = () => {
    return localStorage.getItem('role');
  };

  // When "Upload Prescription" is clicked, this function runs
  // If user is not logged in, it sends them to the register page first
  // If user is logged in, it sends them to their dashboard based on role
  const handleUploadPrescription = () => {
    if (!isAuthenticated()) {
      navigate('/register', {
        state: { message: 'Please register or login first to upload a prescription.' },
      });
    } else {
      const role = getUserRole();
      if (role === 'patient') {
        navigate('/patient-dashboard');
      } else if (role === 'pharmacy') {
        navigate('/pharmacy-dashboard');
      } else {
        navigate('/login');
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">

      {/* This is the top navigation bar. It shows the logo, page links, and login/register buttons */}
      <nav className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4 md:px-12">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-[#0B6E5B]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
              <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
            </svg>
          </span>
          MediFind Nepal
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-gray-700 md:flex">
          <Link to="/" className="border-b-2 border-[#0B6E5B] pb-1 text-[#0B6E5B]">Home</Link>
          <Link to="/find-medicines" className="hover:text-[#0B6E5B]">Find Medicines</Link>

          {/* This button checks login status before opening the upload section */}
          <button onClick={handleUploadPrescription} className="cursor-pointer border-none bg-transparent p-0 hover:text-[#0B6E5B]">
            Upload Prescription
          </button>

          <Link to="/healthcare-directory" className="hover:text-[#0B6E5B]">Healthcare Directory</Link>
          <a href="#about" className="hover:text-[#0B6E5B]">About Us</a>
          <a href="#contact" className="hover:text-[#0B6E5B]">Contact</a>
        </div>

        {/* These are the login and register buttons for users */}
        <div className="flex items-center gap-3">
          <Link to="/login" className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
            Login
          </Link>
          <Link to="/register" className="flex items-center gap-1 rounded-lg bg-[#0B6E5B] px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-800">
            Register
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </nav>

      {/* This is the main hero section. It explains the platform and gives quick action buttons */}
      <section className="mx-auto flex max-w-7xl flex-col items-center gap-12 bg-[#F4FAF8] px-6 py-16 md:flex-row md:px-12 md:py-24">
        <div className="flex-1">
          {/* Small badge at the top */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-[#0B6E5B]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
              <path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M12 9v6" /><path d="M9 12h6" />
            </svg>
            HEALTHCARE NAVIGATION FOR NEPAL
          </div>

          {/* Main heading */}
          <h1 className="mb-6 text-4xl font-bold leading-tight text-[#0F2E3D] md:text-5xl lg:text-6xl">
            Find the Right<br />Medicine, With<br />
            <span className="text-[#0B6E5B]">Greater Confidence.</span>
          </h1>

          {/* Short description of what the platform does */}
          <p className="mb-8 max-w-xl text-base leading-7 text-gray-600">
            Turn your prescription into a clear, reviewable medicine list.
            Compare pharmacy prices and availability, and request a reservation — all in one place.
          </p>

          {/* Two main buttons: upload prescription and find medicines */}
          <div className="mb-6 flex flex-wrap gap-4">
            <button onClick={handleUploadPrescription} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0B6E5B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Upload Prescription
            </button>

            <Link to="/find-medicines" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              Find Medicines
            </Link>
          </div>

          {/* Search bar to search medicines by name */}
          <div className="flex max-w-xl items-center rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2 h-4 w-4 text-gray-400">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="text" placeholder="Search by medicine, brand or generic name" className="w-full border-none bg-transparent px-3 py-2 text-sm text-gray-700 outline-none placeholder:text-gray-400" />
            <button className="flex items-center gap-2 rounded-md bg-[#0B6E5B] px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800">
              Search
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Right side image and small floating badge */}
        <div className="relative flex-1">
          <img src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900" alt="Pharmacist reviewing prescription" className="w-full rounded-2xl object-cover shadow-lg" loading="eager" />
          <div className="absolute -bottom-4 right-4 flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-lg md:right-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-[#0B6E5B]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900">Pharmacist-led review</p>
              <p className="text-[11px] text-gray-500">People, not OCR, verify unclear details.</p>
            </div>
          </div>
        </div>
      </section>

      {/* This section explains the 5 steps of how the system works */}
      <section className="bg-white px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-bold tracking-wider text-[#0B6E5B] uppercase">The Patient Journey</p>
            <h2 className="mb-3 text-3xl font-bold text-[#0F2E3D] md:text-4xl">How MediFind Works</h2>
            <p className="text-gray-600">Five clear steps from a prescription image to a pharmacy reservation.</p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {/* Step: Upload prescription */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                </div>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Upload Prescription</h3>
              <p className="text-xs leading-relaxed text-gray-600">Add a clear image of your prescription to get started.</p>
            </div>

            {/* Step: Review extracted details */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" /></svg>
                </div>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Review Extracted Details</h3>
              <p className="text-xs leading-relaxed text-gray-600">Check the medicine names, strengths and quantities.</p>
            </div>

            {/* Step: Pharmacist verification */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg>
                </div>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Pharmacist Verification</h3>
              <p className="text-xs leading-relaxed text-gray-600">Send unclear entries for a qualified pharmacist's review.</p>
            </div>

            {/* Step: Find and compare */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                </div>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Find & Compare</h3>
              <p className="text-xs leading-relaxed text-gray-600">Compare listed prices and stock across pharmacies.</p>
            </div>

            {/* Step: Request reservation */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                </div>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Request a Reservation</h3>
              <p className="text-xs leading-relaxed text-gray-600">Send a request and track its status before collection.</p>
            </div>
          </div>
        </div>
      </section>

      {/* This section shows the tools available for medicine discovery */}
      <section className="bg-[#F4FAF8] px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-2 text-xs font-bold tracking-wider text-[#0B6E5B] uppercase">Built Around Prescriptions</p>
            <h2 className="mb-2 text-3xl font-bold text-[#0F2E3D]">Tools for informed medicine discovery</h2>
            <p className="text-gray-600">MediFind Nepal connects patients and pharmacies without changing a doctor's prescription.</p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Tool: Prescription OCR processing */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" /></svg>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">Prescription OCR Processing</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">Turn an image into a draft list of possible medicine details.</p>
              <button onClick={handleUploadPrescription} className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline">
                Explore <span>&rarr;</span>
              </button>
            </div>

            {/* Tool: Patient and pharmacist verification */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">Patient & Pharmacist Verification</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">Review every result and route unclear entries to a pharmacist.</p>
              <button onClick={handleUploadPrescription} className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline">
                Explore <span>&rarr;</span>
              </button>
            </div>

            {/* Tool: Medicine search and generic information */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">Medicine Search & Generic Information</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">Explore sample medicines by name, strength, and active ingredient.</p>
              <Link to="/find-medicines" className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline">
                Explore <span>&rarr;</span>
              </Link>
            </div>

            {/* Tool: Pharmacy price and availability */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /></svg>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">Pharmacy Price & Availability</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">Compare listed prices in NPR and see when stock was last updated.</p>
              <Link to="/find-medicines" className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline">
                Explore <span>&rarr;</span>
              </Link>
            </div>

            {/* Tool: Medicine reservation */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">Medicine Reservation</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">Request collection and follow your reservation status.</p>
              <Link to="/find-medicines" className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline">
                Explore <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* This section shows pharmacy availability and healthcare directory cards */}
      <section className="bg-white px-6 py-16 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Card: Pharmacy availability */}
            <div className="rounded-xl border border-gray-100 bg-white p-7 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /></svg>
              </div>
              <h3 className="mb-2 text-xl font-bold text-[#0F2E3D]">Pharmacy availability</h3>
              <p className="mb-5 text-sm leading-relaxed text-gray-600">
                Compare sample prices and stock. Availability reflects the last pharmacy update and is not guaranteed.
              </p>
              <Link to="/find-medicines" className="inline-flex items-center gap-1 text-sm font-bold text-[#0B6E5B] hover:underline">
                Compare pharmacies <span>&rarr;</span>
              </Link>
            </div>

            {/* Card: Healthcare directory */}
            <div className="rounded-xl border border-gray-100 bg-white p-7 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M12 9v6" /><path d="M9 12h6" /></svg>
              </div>
              <h3 className="mb-2 text-xl font-bold text-[#0F2E3D]">Healthcare directory</h3>
              <p className="mb-5 text-sm leading-relaxed text-gray-600">
                Browse sample hospitals and departments in Nepal. The directory is informational, not a medical recommendation.
              </p>
              <Link to="/healthcare-directory" className="inline-flex items-center gap-1 text-sm font-bold text-[#0B6E5B] hover:underline">
                Browse directory <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* This bar shows the main trust features of the platform */}
      <div className="border-b border-gray-100 bg-white px-6 py-6 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-8 text-xs font-medium text-gray-600 md:justify-between">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-[#0B6E5B]"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            Patient privacy first
          </div>
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-[#0B6E5B]"><polyline points="20 6 9 17 4 12" /></svg>
            Human-reviewed workflow
          </div>
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-[#0B6E5B]"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
            Designed for Nepal
          </div>
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-[#0B6E5B]"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
            Academic prototype
          </div>
        </div>
      </div>

      {/* This section gives a short description about MediFind Nepal */}
      <section id="about" className="bg-gray-50 px-6 py-16 text-center md:px-12">
        <h2 className="mb-5 text-3xl font-bold text-gray-900">About MediFind Nepal</h2>
        <p className="mx-auto max-w-3xl leading-8 text-gray-600">
          MediFind Nepal is a web-based platform designed to make prescription medicine discovery easier by connecting patients with pharmacy medicine availability.
        </p>
      </section>

      {/* This is the footer. It shows brand info, useful links, and contact details */}
      <footer id="contact" className="bg-[#0C2D3E] px-6 py-14 text-white md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {/* Brand info */}
            <div>
              <div className="mb-4 flex items-center gap-2 text-xl font-bold">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                    <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
                  </svg>
                </span>
                MediFind <span className="text-[#4FD1C5]">Nepal</span>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-gray-300">
                A prototype for navigating prescriptions and discovering medicines in Nepal.
              </p>
            </div>

            {/* Useful links */}
            <div>
              <h4 className="mb-4 text-sm font-bold text-white">Explore</h4>
              <ul className="space-y-3 text-sm text-gray-300">
                <li><Link to="/find-medicines" className="hover:text-white">Find Medicines</Link></li>
                <li><button onClick={handleUploadPrescription} className="cursor-pointer bg-transparent p-0 hover:text-white">Upload Prescription</button></li>
                <li><Link to="/healthcare-directory" className="hover:text-white">Healthcare Directory</Link></li>
                <li><a href="#about" className="hover:text-white">About Us</a></li>
              </ul>
            </div>

            {/* Contact info */}
            <div>
              <h4 className="mb-4 text-sm font-bold text-white">Contact</h4>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-[#4FD1C5]">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
                  </svg>
                  nishaacharya@medifind.com
                </li>
                <li>Itahari, Nepal</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-gray-700 pt-6 text-xs text-gray-400">
            Not a substitute for professional medical advice.
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Home;
import { Link, useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  // Check if user is authenticated (checks localStorage token)
  // Adjust the key name based on your backend login logic
  const isAuthenticated = () => {
    return !!localStorage.getItem('token');
  };

  // Handler for Upload Prescription button with Auth Guard
  const handleUploadPrescription = () => {
    if (!isAuthenticated()) {
      navigate('/login', {
        state: { message: 'Please login or register to upload a prescription.' },
      });
    } else {
      navigate('/upload-prescription');
    }
  };

  return (
    <div className="min-h-screen bg-white">

      {/* ==================== 1. NAVIGATION BAR ==================== */}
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
          <button onClick={handleUploadPrescription} className="cursor-pointer border-none bg-transparent p-0 hover:text-[#0B6E5B]">
            Upload Prescription
          </button>
          <Link to="/healthcare-directory" className="hover:text-[#0B6E5B]">Healthcare Directory</Link>
          <a href="#about" className="hover:text-[#0B6E5B]">About Us</a>
          <a href="#contact" className="hover:text-[#0B6E5B]">Contact</a>
        </div>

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

      {/* ==================== 2. HERO SECTION ==================== */}
      <section className="mx-auto flex max-w-7xl flex-col items-center gap-12 bg-[#F4FAF8] px-6 py-16 md:flex-row md:px-12 md:py-24">
        <div className="flex-1">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-[#0B6E5B]">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
              <path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M12 9v6" /><path d="M9 12h6" />
            </svg>
            HEALTHCARE NAVIGATION FOR NEPAL
          </div>

          <h1 className="mb-6 text-4xl font-bold leading-tight text-[#0F2E3D] md:text-5xl lg:text-6xl">
            Find the Right<br />Medicine, With<br />
            <span className="text-[#0B6E5B]">Greater Confidence.</span>
          </h1>

          <p className="mb-8 max-w-xl text-base leading-7 text-gray-600">
            Turn your prescription into a clear, reviewable medicine list.
            Compare pharmacy prices and availability, and request a reservation — all in one place.
          </p>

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
      {/* ==================== 4. HOW MEDIFIND WORKS (THE PATIENT JOURNEY) ==================== */}
      <section className="bg-white px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-bold tracking-wider text-[#0B6E5B] uppercase">The Patient Journey</p>
            <h2 className="mb-3 text-3xl font-bold text-[#0F2E3D] md:text-4xl">How MediFind Works</h2>
            <p className="text-gray-600">Five clear steps from a prescription image to a pharmacy reservation.</p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {/* Step 01 */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                </div>
                <span className="text-xs font-bold text-[#0B6E5B]">01</span>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Upload Prescription</h3>
              <p className="text-xs leading-relaxed text-gray-600">Add a clear image of your prescription to get started.</p>
            </div>

            {/* Step 02 */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" /></svg>
                </div>
                <span className="text-xs font-bold text-[#0B6E5B]">02</span>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Review Extracted Details</h3>
              <p className="text-xs leading-relaxed text-gray-600">Check the medicine names, strengths and quantities.</p>
            </div>

            {/* Step 03 */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg>
                </div>
                <span className="text-xs font-bold text-[#0B6E5B]">03</span>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Pharmacist Verification</h3>
              <p className="text-xs leading-relaxed text-gray-600">Send unclear entries for a qualified pharmacist's review.</p>
            </div>

            {/* Step 04 */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                </div>
                <span className="text-xs font-bold text-[#0B6E5B]">04</span>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Find & Compare</h3>
              <p className="text-xs leading-relaxed text-gray-600">Compare listed prices and stock across pharmacies.</p>
            </div>

            {/* Step 05 */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                </div>
                <span className="text-xs font-bold text-[#0B6E5B]">05</span>
              </div>
              <h3 className="mb-2 text-sm font-bold text-gray-900">Request a Reservation</h3>
              <p className="text-xs leading-relaxed text-gray-600">Send a request and track its status before collection.</p>
            </div>
          </div>
        </div>
      </section>

            {/* ==================== 5. TOOLS FOR INFORMED MEDICINE DISCOVERY ==================== */}
      <section className="bg-[#F4FAF8] px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-2 text-xs font-bold tracking-wider text-[#0B6E5B] uppercase">Built Around Prescriptions</p>
            <h2 className="mb-2 text-3xl font-bold text-[#0F2E3D]">Tools for informed medicine discovery</h2>
            <p className="text-gray-600">MediFind Nepal connects patients and pharmacies without changing a doctor's prescription.</p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Tool 1 */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" /></svg>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">Prescription OCR Processing</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">Turn an image into a draft list of possible medicine details.</p>
              <Link to="/upload-prescription" className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline">
                Explore <span>&rarr;</span>
              </Link>
            </div>

            {/* Tool 2 */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">Patient & Pharmacist Verification</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">Review every result and route unclear entries to a pharmacist.</p>
              <Link to="/upload-prescription" className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline">
                Explore <span>&rarr;</span>
              </Link>
            </div>

            {/* Tool 3 */}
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

            {/* Tool 4 */}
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

            {/* Tool 5 */}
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

      {/* ==================== 6. PHARMACY AVAILABILITY & HEALTHCARE DIRECTORY ==================== */}
      <section className="bg-white px-6 py-16 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Pharmacy Availability Card */}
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

            {/* Healthcare Directory Card */}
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

          {/* Safety Banner */}
          <div className="mt-8 flex items-start gap-3 rounded-xl border border-teal-100 bg-[#EAF7F3] p-5">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#0B6E5B]">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <p className="text-sm leading-relaxed text-gray-700">
              <span className="font-bold text-[#0F2E3D]">Safety comes first.</span> MediFind Nepal supports medicine discovery, not diagnosis, prescribing or medical advice. Do not upload real prescriptions or personal information to this prototype.
            </p>
          </div>
        </div>
      </section>
      {/* ==================== 3. BOTTOM TRUST BAR ==================== */}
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
      {/* Yeti bata tala Commit 2 ko code */}

    </div>
  );
};

export default Home;
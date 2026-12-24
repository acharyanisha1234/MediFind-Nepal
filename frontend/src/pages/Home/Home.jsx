import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Reusable icon component
const Icon = ({ name, className = 'h-5 w-5' }) => {
  const icons = {
    plus: 'M12 3v18M3 12h18',
    arrow: 'M5 12h14M12 5l7 7-7 7',
    upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
    search: 'M11 11m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0M21 21l-4.35-4.35',
    hospital: 'M3 21h18M5 21V7l7-4 7 4v14M12 9v6M9 12h6',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10',
    check: 'M20 6L9 17l-5-5',
    location: 'M20 10c0 7-8 12-8 12S4 17 4 10a8 8 0 1 1 16 0ZM12 10h.01',
    document: 'M4 7V4h16v3M9 20h6M12 4v16',
    pharmacy: 'M6 2h12l3 4v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6l3-4ZM3 6h18',
    reservation: 'M6 2h12l3 4v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6l3-4ZM3 6h18M8 10a4 4 0 0 0 8 0',
    email: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM22 6l-10 7L2 6',
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={icons[name] || icons.check} />
    </svg>
  );
};

const journeySteps = [
  {
    icon: 'upload',
    title: 'Upload Prescription',
    description: 'Add a clear image of your prescription to get started.',
  },
  {
    icon: 'document',
    title: 'Review Extracted Details',
    description: 'Check the medicine names, strengths and quantities.',
  },
  {
    icon: 'shield',
    title: 'Pharmacist Verification',
    description: "Send unclear entries for a qualified pharmacist's review.",
  },
  {
    icon: 'search',
    title: 'Find & Compare',
    description: 'Compare listed prices and stock across pharmacies.',
  },
  {
    icon: 'reservation',
    title: 'Request a Reservation',
    description: 'Send a request and track its status before collection.',
  },
];

const platformFeatures = [
  {
    icon: 'document',
    title: 'Prescription OCR Processing',
    description: 'Turn an image into a draft list of possible medicine details.',
    action: 'upload',
  },
  {
    icon: 'shield',
    title: 'Patient & Pharmacist Verification',
    description: 'Review every result and route unclear entries to a pharmacist.',
    action: 'upload',
  },
  {
    icon: 'search',
    title: 'Medicine Search & Generic Information',
    description: 'Explore medicines by name, strength and active ingredient.',
    action: 'search',
  },
  {
    icon: 'pharmacy',
    title: 'Pharmacy Price & Availability',
    description: 'Compare listed prices in NPR and see when stock was last updated.',
    action: 'search',
  },
  {
    icon: 'reservation',
    title: 'Medicine Reservation',
    description: 'Request collection and follow your reservation status.',
    action: 'search',
  },
];

const Home = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  // Redirect users according to their login status and role
  const handleUploadPrescription = () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) {
      navigate('/register', {
        state: {
          message: 'Please register or login first to upload a prescription.',
        },
      });
      return;
    }

    if (role === 'patient') {
      navigate('/patient-dashboard');
    } else if (role === 'pharmacy') {
      navigate('/pharmacy-dashboard');
    } else if (role === 'admin') {
      navigate('/admin-dashboard');
    } else {
      navigate('/login');
    }
  };

  // Search medicines
  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchTerm.trim();

    if (query) {
      navigate(`/find-medicines?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/find-medicines');
    }
  };

  const handleFeatureAction = (action) => {
    if (action === 'upload') {
      handleUploadPrescription();
    } else {
      navigate('/find-medicines');
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-800">

      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white px-6 py-4 md:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold text-[#0B6E5B]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B] text-white">
              <Icon name="plus" />
            </span>
            MediFind Nepal
          </Link>

          <div className="hidden items-center gap-6 text-sm font-medium text-gray-700 md:flex">
            <Link to="/" className="border-b-2 border-[#0B6E5B] pb-1 text-[#0B6E5B]">
              Home
            </Link>

            <Link to="/find-medicines" className="transition hover:text-[#0B6E5B]">
              Find Medicines
            </Link>

            <button
              onClick={handleUploadPrescription}
              className="cursor-pointer transition hover:text-[#0B6E5B]"
            >
              Upload Prescription
            </button>

            <Link
              to="/healthcare-directory"
              className="transition hover:text-[#0B6E5B]"
            >
              Healthcare Directory
            </Link>

            <a href="#about" className="transition hover:text-[#0B6E5B]">
              About Us
            </a>

            <a href="#contact" className="transition hover:text-[#0B6E5B]">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 md:px-5"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-2 rounded-lg bg-[#0B6E5B] px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 md:px-5"
            >
              Register
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-[#F4FAF8] px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-12 md:flex-row">

          <div className="flex-1">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-2 text-xs font-semibold tracking-wide text-[#0B6E5B]">
              <Icon name="hospital" className="h-4 w-4" />
              HEALTHCARE NAVIGATION FOR NEPAL
            </div>

            <h1 className="mb-6 text-4xl font-bold leading-tight text-[#0F2E3D] md:text-5xl lg:text-6xl">
              Find the Right
              <br />
              Medicine, With
              <br />
              <span className="text-[#0B6E5B]">
                Greater Confidence.
              </span>
            </h1>

            <p className="mb-8 max-w-xl text-base leading-7 text-gray-600">
              Turn your prescription into a clear, reviewable medicine list.
              Compare pharmacy prices and availability, and request a
              reservation — all in one place.
            </p>

            <div className="mb-6 flex flex-wrap gap-4">

              <button
                onClick={handleUploadPrescription}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B6E5B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                <Icon name="upload" className="h-4 w-4" />
                Upload Prescription
              </button>

              <Link
                to="/find-medicines"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <Icon name="search" className="h-4 w-4" />
                Find Medicines
              </Link>

            </div>

            {/* Medicine Search */}
            <form
              onSubmit={handleSearch}
              className="flex max-w-xl items-center rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm"
            >
              <Icon name="search" className="ml-2 h-4 w-4 shrink-0 text-gray-400" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by medicine, brand or generic name"
                aria-label="Search medicines"
                className="w-full min-w-0 border-none bg-transparent px-3 py-2 text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />

              <button
                type="submit"
                className="flex shrink-0 items-center gap-2 rounded-md bg-[#0B6E5B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 md:px-5"
              >
                Search
                <Icon name="arrow" className="h-4 w-4" />
              </button>
            </form>

          </div>

          {/* Hero Image */}
          <div className="relative w-full flex-1">
            <img
              src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900"
              alt="Medicine and pharmacy supplies"
              className="w-full rounded-2xl object-cover shadow-lg"
              loading="eager"
            />

            <div className="absolute -bottom-5 right-3 flex items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-lg md:right-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-[#0B6E5B]">
                <Icon name="shield" />
              </div>

              <div>
                <p className="text-xs font-bold text-gray-900">
                  Pharmacist-led review
                </p>
                <p className="text-[11px] text-gray-500">
                  Unclear details can be reviewed by a pharmacist.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* How MediFind Works */}
      <section className="bg-white px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-bold tracking-wider text-[#0B6E5B] uppercase">
              The Patient Journey
            </p>

            <h2 className="mb-3 text-3xl font-bold text-[#0F2E3D] md:text-4xl">
              How MediFind Works
            </h2>

            <p className="text-gray-600">
              Five clear steps from a prescription image to a pharmacy reservation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {journeySteps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <Icon name={step.icon} />
                </div>

                <p className="mb-2 text-xs font-semibold text-[#0B6E5B]">
                  STEP 0{index + 1}
                </p>

                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="text-xs leading-relaxed text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Platform Features */}
      <section className="bg-[#F4FAF8] px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10">
            <p className="mb-2 text-xs font-bold tracking-wider text-[#0B6E5B] uppercase">
              Built Around Prescriptions
            </p>

            <h2 className="mb-2 text-3xl font-bold text-[#0F2E3D]">
              Tools for Informed Medicine Discovery
            </h2>

            <p className="text-gray-600">
              MediFind Nepal connects patients and pharmacies without changing
              a doctor's prescription.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {platformFeatures.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
                  <Icon name={feature.icon} />
                </div>

                <h3 className="mb-2 text-base font-bold text-gray-900">
                  {feature.title}
                </h3>

                <p className="mb-4 text-sm leading-relaxed text-gray-600">
                  {feature.description}
                </p>

                <button
                  onClick={() => handleFeatureAction(feature.action)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E5B] hover:underline"
                >
                  Explore
                  <Icon name="arrow" className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Pharmacy and Healthcare Directory */}
      <section className="bg-white px-6 py-16 md:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2">

          <div className="rounded-xl border border-gray-100 bg-white p-7 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
              <Icon name="pharmacy" />
            </div>

            <h3 className="mb-2 text-xl font-bold text-[#0F2E3D]">
              Pharmacy Availability
            </h3>

            <p className="mb-5 text-sm leading-relaxed text-gray-600">
              Compare listed prices and stock. Availability reflects the last
              pharmacy update and is not guaranteed.
            </p>

            <Link
              to="/find-medicines"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#0B6E5B] hover:underline"
            >
              Compare Pharmacies
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-7 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-[#0B6E5B]">
              <Icon name="hospital" />
            </div>

            <h3 className="mb-2 text-xl font-bold text-[#0F2E3D]">
              Healthcare Directory
            </h3>

            <p className="mb-5 text-sm leading-relaxed text-gray-600">
              Browse hospital details and departments in Nepal. The directory
              provides general information, not medical recommendations.
            </p>

            <Link
              to="/healthcare-directory"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#0B6E5B] hover:underline"
            >
              Browse Directory
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* Trust Information */}
      <section className="border-y border-gray-100 bg-white px-6 py-6 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-8 text-xs font-medium text-gray-600 md:justify-between">

          <div className="flex items-center gap-2">
            <Icon name="shield" className="h-4 w-4 text-[#0B6E5B]" />
            Patient privacy first
          </div>

          <div className="flex items-center gap-2">
            <Icon name="check" className="h-4 w-4 text-[#0B6E5B]" />
            Human-reviewed workflow
          </div>

          <div className="flex items-center gap-2">
            <Icon name="location" className="h-4 w-4 text-[#0B6E5B]" />
            Designed for Nepal
          </div>

          <div className="flex items-center gap-2">
            <Icon name="document" className="h-4 w-4 text-[#0B6E5B]" />
            Academic prototype
          </div>

        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="scroll-mt-20 bg-gray-50 px-6 py-16 text-center md:px-12"
      >
        <div className="mx-auto max-w-3xl">

          <p className="mb-2 text-xs font-bold tracking-wider text-[#0B6E5B] uppercase">
            About Us
          </p>

          <h2 className="mb-5 text-3xl font-bold text-[#0F2E3D]">
            About MediFind Nepal
          </h2>

          <p className="leading-8 text-gray-600">
            MediFind Nepal is a web-based platform designed to make
            prescription medicine discovery easier by connecting patients
            with pharmacy medicine availability. It helps users review
            prescription details, compare medicine availability and request
            reservations through a single platform.
          </p>

        </div>
      </section>

      {/* Footer */}
      <footer
        id="contact"
        className="scroll-mt-20 bg-[#0C2D3E] px-6 py-14 text-white md:px-12"
      >
        <div className="mx-auto max-w-7xl">

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">

            {/* Brand Information */}
            <div>
              <div className="mb-4 flex items-center gap-2 text-xl font-bold">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B6E5B]">
                  <Icon name="plus" />
                </span>

                MediFind <span className="text-[#4FD1C5]">Nepal</span>
              </div>

              <p className="max-w-xs text-sm leading-relaxed text-gray-300">
                A web-based platform for navigating prescriptions and
                discovering medicine availability in Nepal.
              </p>
            </div>

            {/* Useful Links */}
            <div>
              <h4 className="mb-4 text-sm font-bold text-white">
                Explore
              </h4>

              <ul className="space-y-3 text-sm text-gray-300">
                <li>
                  <Link to="/find-medicines" className="hover:text-white">
                    Find Medicines
                  </Link>
                </li>

                <li>
                  <button
                    onClick={handleUploadPrescription}
                    className="cursor-pointer hover:text-white"
                  >
                    Upload Prescription
                  </button>
                </li>

                <li>
                  <Link to="/healthcare-directory" className="hover:text-white">
                    Healthcare Directory
                  </Link>
                </li>

                <li>
                  <a href="#about" className="hover:text-white">
                    About Us
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Information */}
            <div>
              <h4 className="mb-4 text-sm font-bold text-white">
                Contact
              </h4>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-center gap-2">
                  <Icon name="location" className="h-4 w-4 text-[#4FD1C5]" />
                  Itahari, Nepal
                </li>
              </ul>
            </div>

          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-gray-700 pt-6 text-xs text-gray-400 md:flex-row md:items-center md:justify-between">
            <p>
              © {new Date().getFullYear()} MediFind Nepal. All rights reserved.
            </p>

            <p>
              Not a substitute for professional medical advice.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
};

export default Home;
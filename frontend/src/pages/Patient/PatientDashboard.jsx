
import { Link, useNavigate } from 'react-router-dom';

const PatientDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('rememberMe');
    navigate('/login');
  };

  const features = [
    {
      title: 'Find Medicines',
      description: 'Search for medicines and check their availability.',
      path: '/find-medicines',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
          className="h-7 w-7">
          <path d="m10.5 20.5 10-10a5.66 5.66 0 0 0-8-8l-10 10a5.66 5.66 0 0 0 8 8Z" />
          <path d="m8 8 8 8" />
        </svg>
      )
    },
    {
      title: 'Upload Prescription',
      description: 'Upload your prescription to identify medicines.',
      path: '/upload-prescription',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
          className="h-7 w-7">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      )
    },
    {
      title: 'Healthcare Directory',
      description: 'Explore hospitals and healthcare departments.',
      path: '/healthcare-directory',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
          className="h-7 w-7">
          <path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
          <path d="M9 7h6M12 4v6M9 14h2v2H9zM14 14h2v2h-2zM10 21v-4h4v4" />
        </svg>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-[#F4FAF8]">

      {/* Navbar */}
      <nav className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5 md:px-12">
        <Link to="/" className="text-xl font-bold text-[#0B6E5B]">
          MediFind Nepal
        </Link>

        <button
          onClick={handleLogout}
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
        >
          Logout
        </button>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-10">

        {/* Welcome Section */}
        <section className="mb-10 rounded-2xl bg-[#0B6E5B] px-8 py-10 text-white">
          <p className="mb-2 text-sm font-medium text-teal-100">
            PATIENT DASHBOARD
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Welcome to MediFind Nepal!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-teal-50">
            Find medicines, upload your prescriptions and explore
            available pharmacy services in one place.
          </p>
        </section>

        {/* Dashboard Features */}
        <section>
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              Your Dashboard
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Access the services available on MediFind Nepal.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Link
                key={feature.title}
                to={feature.path}
                className="group rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B] transition group-hover:bg-[#0B6E5B] group-hover:text-white">
                  {feature.icon}
                </div>

                <h3 className="font-bold text-gray-800">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#0B6E5B]">
                  Explore
                  <span aria-hidden="true">→</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* About Section */}
        <section className="mt-10 rounded-xl border border-teal-100 bg-white p-6">
          <h2 className="font-bold text-gray-800">
            About MediFind Nepal
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            MediFind Nepal helps patients discover medicines,
            understand prescription information and compare
            medicine availability across pharmacies.
          </p>
        </section>

      </main>
    </div>
  );
};

export default PatientDashboard;

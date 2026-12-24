
import { Link, useNavigate } from 'react-router-dom';

const PharmacyDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('rememberMe');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F4FAF8]">

      {/* Navbar */}
      <nav className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5 md:px-12">
        <Link to="/" className="text-xl font-bold text-[#0B6E5B]">
          MediFind Nepal
        </Link>

        <button
          onClick={handleLogout}
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Logout
        </button>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-10">

        <section className="rounded-2xl bg-[#0B6E5B] p-8 text-white">
          <p className="mb-2 text-sm font-medium text-teal-100">
            PHARMACY DASHBOARD
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Welcome to MediFind Nepal!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-teal-50">
            Manage your pharmacy account and access your pharmacy
            services through MediFind Nepal.
          </p>
        </section>

        <section className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
            >
              <path d="m10.5 20.5 10-10a5.66 5.66 0 0 0-8-8l-10 10a5.66 5.66 0 0 0 8 8Z" />
              <path d="m8 8 8 8" />
            </svg>
          </div>

          <h2 className="text-lg font-bold text-gray-800">
            Pharmacy Portal
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Your pharmacy account is successfully logged in.
            Pharmacy management features will be available here.
          </p>
        </section>

      </main>
    </div>
  );
};

export default PharmacyDashboard;

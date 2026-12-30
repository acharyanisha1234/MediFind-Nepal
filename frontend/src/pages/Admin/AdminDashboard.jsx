
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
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
      <nav className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5 shadow-sm md:px-12">

        <Link
          to="/admin-dashboard"
          className="text-xl font-bold text-[#0B6E5B]"
        >
          MediFind Nepal
        </Link>

        <div className="flex items-center gap-4">
          <span className="hidden text-sm font-medium text-gray-600 sm:block">
            Administrator
          </span>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Logout
          </button>
        </div>

      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* Welcome Section */}
        <section className="rounded-2xl bg-[#0B6E5B] px-8 py-10 text-white">

          <p className="mb-2 text-sm font-medium tracking-wide text-teal-100">
            ADMIN DASHBOARD
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Welcome, Admin!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-teal-50">
            Welcome to the MediFind Nepal Admin Panel.
            Manage pharmacy applications and monitor platform
            activities from one place.
          </p>

        </section>

        {/* Dashboard Overview */}
        <section className="mt-8">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              Dashboard Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Overview of your administrator workspace.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {/* Pharmacy Applications */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B]">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <path d="M3 21h18" />
                  <path d="M5 21V7l8-4 6 4v14" />
                  <path d="M9 21v-6h6v6" />
                  <path d="M9 10h.01M15 10h.01" />
                </svg>

              </div>

              <h3 className="font-bold text-gray-800">
                Pharmacy Applications
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Review and manage pharmacy registration applications.
              </p>

            </div>

            {/* Platform Management */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="10" cy="7" r="4" />
                  <path d="M20 8v6M23 11h-6" />
                </svg>

              </div>

              <h3 className="font-bold text-gray-800">
                User Management
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Manage and monitor platform user accounts.
              </p>

            </div>

            {/* System Management */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-700">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.7.34l-.06.06h-3.4l-.06-.06a1.7 1.7 0 0 0-1.7-.34l-.08.02-1.7-2.94.06-.06A1.7 1.7 0 0 0 9.72 15l-.08-.02v-3.4l.08-.02a1.7 1.7 0 0 0-.34-1.88l-.06-.06 1.7-2.94.08.02a1.7 1.7 0 0 0 1.7-.34l.06-.06h3.4l.06.06a1.7 1.7 0 0 0 1.7.34l.08-.02 1.7 2.94-.06.06a1.7 1.7 0 0 0-.34 1.88l.08.02v3.4z" />
                </svg>

              </div>

              <h3 className="font-bold text-gray-800">
                System Management
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Monitor and manage the MediFind Nepal platform.
              </p>

            </div>

          </div>

        </section>

        {/* Admin Information */}
        <section className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

          <h2 className="font-bold text-gray-800">
            Administrator Workspace
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Use the administrator dashboard to review pharmacy
            registration requests and oversee the MediFind Nepal
            platform.
          </p>

        </section>

      </main>

    </div>
  );
};

export default AdminDashboard;

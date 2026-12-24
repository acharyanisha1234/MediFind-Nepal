
const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-[#F4FAF8]">

      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-xl font-bold text-[#0B6E5B]">
          MediFind Nepal
        </h1>

        <button
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            localStorage.removeItem('rememberMe');
            window.location.href = '/login';
          }}
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Logout
        </button>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-2xl bg-[#0B6E5B] p-8 text-white">
          <p className="mb-2 text-sm text-teal-100">
            ADMIN DASHBOARD
          </p>

          <h1 className="text-3xl font-bold">
            Welcome, Admin!
          </h1>

          <p className="mt-3 text-sm text-teal-50">
            Welcome to MediFind Nepal Admin Panel.
            Manage and monitor the platform from here.
          </p>
        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800">
            Admin Portal
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Your administrator account is successfully logged in.
          </p>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

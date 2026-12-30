
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    localStorage.setItem('appLanguage', language);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('rememberMe');

    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F4FAF8]">

      {/* Navbar */}
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm md:px-12">

        <h1 className="text-xl font-bold text-[#0B6E5B]">
          MediFind Nepal
        </h1>

        <div className="flex items-center gap-3">

          {/* Language Switcher */}
          <div className="flex items-center rounded-lg border border-gray-200 p-1">

            <button
              type="button"
              onClick={() => changeLanguage('en')}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                i18n.language === 'en'
                  ? 'bg-[#0B6E5B] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {t('language.english')}
            </button>

            <button
              type="button"
              onClick={() => changeLanguage('ne')}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                i18n.language === 'ne'
                  ? 'bg-[#0B6E5B] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {t('language.nepali')}
            </button>

          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            {t('admin.logout')}
          </button>

        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-10">

        {/* Welcome Section */}
        <div className="rounded-2xl bg-[#0B6E5B] p-8 text-white">

          <p className="mb-2 text-sm font-medium text-teal-100">
            {t('admin.dashboard')}
          </p>

          <h1 className="text-3xl font-bold">
            {t('admin.welcome')}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50">
            {t('admin.description')}
          </p>

        </div>

        {/* Dashboard Cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {/* Pharmacy Applications */}
          <Link
            to="/admin-dashboard"
            className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-teal-50 text-2xl">
              🏥
            </div>

            <h2 className="text-lg font-bold text-gray-800">
              {t('admin.pharmacyApplications')}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {t('admin.pharmacyDescription')}
            </p>
          </Link>

          {/* User Management */}
          <div className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-2xl">
              👥
            </div>

            <h2 className="text-lg font-bold text-gray-800">
              {t('admin.userManagement')}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {t('admin.userDescription')}
            </p>

          </div>

          {/* System Management */}
          <div className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-50 text-2xl">
              ⚙️
            </div>

            <h2 className="text-lg font-bold text-gray-800">
              {t('admin.systemManagement')}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {t('admin.systemDescription')}
            </p>

          </div>

        </div>

        {/* Admin Portal Information */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-lg font-bold text-gray-800">
            {t('admin.adminPortal')}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {t('admin.portalDescription')}
          </p>

        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;

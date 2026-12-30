
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Building2,
  Users,
  Settings,
  ShieldCheck
} from 'lucide-react';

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

  const dashboardCards = [
    {
      title: t('admin.pharmacyApplications'),
      description: t('admin.pharmacyDescription'),
      icon: Building2,
      iconColor: 'text-teal-700',
      iconBackground: 'bg-teal-50',
      link: '/admin-dashboard',
      clickable: true
    },
    {
      title: t('admin.userManagement'),
      description: t('admin.userDescription'),
      icon: Users,
      iconColor: 'text-blue-700',
      iconBackground: 'bg-blue-50',
      clickable: false
    },
    {
      title: t('admin.systemManagement'),
      description: t('admin.systemDescription'),
      icon: Settings,
      iconColor: 'text-purple-700',
      iconBackground: 'bg-purple-50',
      clickable: false
    }
  ];

  return (
    <div className="min-h-screen bg-[#F4FAF8]">

      {/* Navbar */}
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm md:px-12">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50">
            <ShieldCheck className="h-6 w-6 text-[#0B6E5B]" />
          </div>

          <h1 className="text-xl font-bold text-[#0B6E5B]">
            MediFind Nepal
          </h1>
        </div>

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

          {dashboardCards.map((card, index) => {
            const Icon = card.icon;

            const cardContent = (
              <>
                <div
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBackground}`}
                >
                  <Icon
                    className={`h-6 w-6 ${card.iconColor}`}
                    strokeWidth={1.8}
                  />
                </div>

                <h2 className="text-lg font-bold text-gray-800">
                  {card.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {card.description}
                </p>
              </>
            );

            return card.clickable ? (
              <Link
                key={index}
                to={card.link}
                className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-md"
              >
                {cardContent}
              </Link>
            ) : (
              <div
                key={index}
                className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                {cardContent}
              </div>
            );
          })}

        </div>

        {/* Admin Portal Information */}
        <div className="mt-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50">
              <ShieldCheck className="h-5 w-5 text-[#0B6E5B]" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {t('admin.adminPortal')}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {t('admin.portalDescription')}
              </p>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;

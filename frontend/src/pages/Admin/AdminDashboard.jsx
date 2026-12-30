
import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Building2,
  Users,
  Settings,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ClipboardList
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [statistics, setStatistics] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    underReviewApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    overdueApplications: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  // Fetch dashboard statistics from backend
  const fetchDashboardStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/dashboard/statistics`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || t('admin.statisticsError')
        );
      }

      setStatistics(result.data);

    } catch (err) {
      console.error('Dashboard statistics error:', err);
      setError(err.message || t('admin.statisticsError'));

    } finally {
      setLoading(false);
    }
  }, [navigate, t]);

  useEffect(() => {
    fetchDashboardStatistics();
  }, [fetchDashboardStatistics]);

  const statisticsCards = [
    {
      title: t('admin.totalApplications'),
      value: statistics.totalApplications,
      icon: ClipboardList,
      iconColor: 'text-slate-700',
      iconBackground: 'bg-slate-100'
    },
    {
      title: t('admin.pendingApplications'),
      value: statistics.pendingApplications,
      icon: Clock,
      iconColor: 'text-amber-700',
      iconBackground: 'bg-amber-50'
    },
    {
      title: t('admin.underReviewApplications'),
      value: statistics.underReviewApplications,
      icon: RefreshCw,
      iconColor: 'text-blue-700',
      iconBackground: 'bg-blue-50'
    },
    {
      title: t('admin.approvedApplications'),
      value: statistics.approvedApplications,
      icon: CheckCircle,
      iconColor: 'text-green-700',
      iconBackground: 'bg-green-50'
    },
    {
      title: t('admin.rejectedApplications'),
      value: statistics.rejectedApplications,
      icon: XCircle,
      iconColor: 'text-red-700',
      iconBackground: 'bg-red-50'
    },
    {
      title: t('admin.overdueApplications'),
      value: statistics.overdueApplications,
      icon: AlertTriangle,
      iconColor: 'text-orange-700',
      iconBackground: 'bg-orange-50'
    }
  ];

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

        {/* Statistics Section */}
        <section className="mt-8">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold text-gray-800">
                {t('admin.statisticsTitle')}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {t('admin.statisticsDescription')}
              </p>
            </div>

            <button
              type="button"
              onClick={fetchDashboardStatistics}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              />

              {t('admin.refresh')}
            </button>

          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4">

              <p className="text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchDashboardStatistics}
                className="text-sm font-semibold text-red-700 underline"
              >
                {t('admin.tryAgain')}
              </button>

            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {statisticsCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >

                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        {card.title}
                      </p>

                      <h3 className="mt-3 text-3xl font-bold text-gray-800">
                        {loading ? (
                          <span className="inline-block h-9 w-12 animate-pulse rounded bg-gray-200" />
                        ) : (
                          card.value.toLocaleString(
                            i18n.language === 'ne' ? 'ne-NP' : 'en-US'
                          )
                        )}
                      </h3>
                    </div>

                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBackground}`}
                    >
                      <Icon
                        className={`h-6 w-6 ${card.iconColor}`}
                        strokeWidth={1.8}
                      />
                    </div>

                  </div>

                </div>
              );
            })}

          </div>

        </section>

        {/* Dashboard Management Cards */}
        <section className="mt-10">

          <h2 className="mb-5 text-xl font-bold text-gray-800">
            {t('admin.managementTitle')}
          </h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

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

                  <h3 className="text-lg font-bold text-gray-800">
                    {card.title}
                  </h3>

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

        </section>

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

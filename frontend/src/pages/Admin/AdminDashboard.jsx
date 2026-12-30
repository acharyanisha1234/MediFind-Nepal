
import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  ShieldCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ClipboardList,
  Bell,
  ArrowRight,
  CalendarDays,
  Phone,
  MapPin,
  Hash,
  Pill,
  BarChart3,
  Menu,
  X,
  HelpCircle,
  LogOut,
  Activity,
  FileText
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

  const [pendingApplications, setPendingApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [error, setError] = useState('');
  const [applicationsError, setApplicationsError] = useState('');
  const [lastChecked, setLastChecked] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  // Fetch dashboard statistics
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
        throw new Error(result.message || t('admin.statisticsError'));
      }

      setStatistics(result.data);
    } catch (err) {
      console.error('Dashboard statistics error:', err);
      setError(err.message || t('admin.statisticsError'));
    } finally {
      setLoading(false);
    }
  }, [navigate, t]);

  // Fetch pending pharmacy applications
  const fetchPendingApplications = useCallback(async () => {
    try {
      setApplicationsLoading(true);
      setApplicationsError('');

      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/pharmacies/pending`,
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
        throw new Error(result.message || t('admin.applicationsError'));
      }

      setPendingApplications(
        Array.isArray(result.data) ? result.data : []
      );
    } catch (err) {
      console.error('Pending applications error:', err);
      setApplicationsError(err.message || t('admin.applicationsError'));
    } finally {
      setApplicationsLoading(false);
    }
  }, [navigate, t]);

  // Refresh dashboard data
  const refreshDashboard = useCallback(async () => {
    await Promise.all([
      fetchDashboardStatistics(),
      fetchPendingApplications()
    ]);

    setLastChecked(new Date());
  }, [fetchDashboardStatistics, fetchPendingApplications]);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  const refreshStatistics = async () => {
    await fetchDashboardStatistics();
    setLastChecked(new Date());
  };

  const refreshApplications = async () => {
    await fetchPendingApplications();
    setLastChecked(new Date());
  };

  // Statistics cards
  const statisticsCards = [
    {
      title: t('admin.totalApplications'),
      value: statistics.totalApplications,
      icon: ClipboardList,
      color: 'text-slate-700',
      background: 'bg-slate-100',
      border: 'border-slate-200'
    },
    {
      title: t('admin.pendingApplications'),
      value: statistics.pendingApplications,
      icon: Clock,
      color: 'text-amber-600',
      background: 'bg-amber-50',
      border: 'border-amber-100'
    },
    {
      title: t('admin.underReviewApplications'),
      value: statistics.underReviewApplications,
      icon: RefreshCw,
      color: 'text-blue-600',
      background: 'bg-blue-50',
      border: 'border-blue-100'
    },
    {
      title: t('admin.approvedApplications'),
      value: statistics.approvedApplications,
      icon: CheckCircle,
      color: 'text-green-600',
      background: 'bg-green-50',
      border: 'border-green-100'
    },
    {
      title: t('admin.rejectedApplications'),
      value: statistics.rejectedApplications,
      icon: XCircle,
      color: 'text-red-600',
      background: 'bg-red-50',
      border: 'border-red-100'
    },
    {
      title: t('admin.overdueApplications'),
      value: statistics.overdueApplications,
      icon: AlertTriangle,
      color: 'text-orange-600',
      background: 'bg-orange-50',
      border: 'border-orange-100'
    }
  ];

  // System modules
  const dashboardModules = [
    {
      title: t('admin.pharmacyApplications'),
      description: t('admin.pharmacyDescription'),
      icon: Building2,
      color: 'text-blue-600',
      background: 'bg-blue-50',
      link: '#applications',
      available: true
    },
    {
      title: t('admin.pharmacyManagement'),
      description: t('admin.pharmacyManagementDescription'),
      icon: ShieldCheck,
      color: 'text-teal-600',
      background: 'bg-teal-50',
      available: false
    },
    {
      title: t('admin.userManagement'),
      description: t('admin.userDescription'),
      icon: Users,
      color: 'text-green-600',
      background: 'bg-green-50',
      available: false
    },
    {
      title: t('admin.medicineManagement'),
      description: t('admin.medicineManagementDescription'),
      icon: Pill,
      color: 'text-purple-600',
      background: 'bg-purple-50',
      available: false
    },
    {
      title: t('admin.reports'),
      description: t('admin.reportsDescription'),
      icon: BarChart3,
      color: 'text-orange-600',
      background: 'bg-orange-50',
      available: false
    },
    {
      title: t('admin.settings'),
      description: t('admin.settingsDescription'),
      icon: Settings,
      color: 'text-slate-600',
      background: 'bg-slate-100',
      available: false
    }
  ];

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleDateString(
      i18n.language === 'ne' ? 'ne-NP' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }
    );
  };

  const formatLastChecked = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleString(
      i18n.language === 'ne' ? 'ne-NP' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    );
  };

  const sidebarItems = [
    {
      label: t('admin.dashboard'),
      icon: LayoutDashboard,
      href: '#dashboard',
      active: true
    },
    {
      label: t('admin.pharmacyApplications'),
      icon: Building2,
      href: '#applications'
    },
    {
      label: t('admin.pharmacyManagement'),
      icon: ShieldCheck,
      href: '#modules'
    },
    {
      label: t('admin.userManagement'),
      icon: Users,
      href: '#modules'
    },
    {
      label: t('admin.medicineManagement'),
      icon: Pill,
      href: '#modules'
    },
    {
      label: t('admin.reports'),
      icon: BarChart3,
      href: '#statistics'
    },
    {
      label: t('admin.settings'),
      icon: Settings,
      href: '#admin-info'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-gray-800">

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50">
              <ShieldCheck className="h-6 w-6 text-[#0B6E5B]" />
            </div>

            <div>
              <h1 className="text-base font-bold text-gray-900">
                MediFind Nepal
              </h1>
              <p className="text-xs text-gray-500">
                {t('admin.adminPortal')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {t('admin.navigation')}
          </p>

          {sidebarItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <a
                key={index}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  item.active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100">
              <ShieldCheck className="h-5 w-5 text-teal-700" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-800">
                {t('admin.adminPortal')}
              </p>
              <p className="text-xs text-gray-500">
                Administrator
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut className="h-5 w-5" />
            {t('admin.logout')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:ml-64">

        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold text-gray-900">
              {t('admin.dashboard')}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center rounded-lg border border-gray-200 p-1">
              <button
                type="button"
                onClick={() => changeLanguage('en')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                  i18n.language === 'en'
                    ? 'bg-[#0B6E5B] text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                EN
              </button>

              <button
                type="button"
                onClick={() => changeLanguage('ne')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                  i18n.language === 'ne'
                    ? 'bg-[#0B6E5B] text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                ने
              </button>
            </div>

            <button
              type="button"
              className="hidden items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 sm:flex"
            >
              <HelpCircle className="h-4 w-4" />
              {t('admin.help')}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">
                {t('admin.logout')}
              </span>
            </button>
          </div>
        </header>

        <main
          id="dashboard"
          className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8"
        >

          {/* Page Heading */}
          <section className="mb-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-sm font-medium text-[#0B6E5B]">
                  MediFind Nepal
                </p>

                <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                  {t('admin.welcome')}
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  {t('admin.description')}
                </p>
              </div>

              <button
                type="button"
                onClick={refreshDashboard}
                disabled={loading || applicationsLoading}
                className="flex items-center gap-2 rounded-lg bg-[#0B6E5B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#095747] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    loading || applicationsLoading ? 'animate-spin' : ''
                  }`}
                />
                {t('admin.refresh')}
              </button>
            </div>

            <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <Clock className="h-3.5 w-3.5" />
              {t('admin.lastChecked')}:
              <span className="font-medium text-gray-700">
                {formatLastChecked(lastChecked)}
              </span>
            </p>
          </section>

          {/* Statistics Cards */}
          <section id="statistics" className="mb-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {t('admin.statisticsTitle')}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {t('admin.statisticsDescription')}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Activity className="h-4 w-4 text-teal-600" />
                {t('admin.liveOverview')}
              </div>
            </div>

            {error && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-700">{error}</p>
                <button
                  type="button"
                  onClick={refreshStatistics}
                  className="text-sm font-semibold text-red-700 underline"
                >
                  {t('admin.tryAgain')}
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {statisticsCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className={`rounded-xl border ${card.border} bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-600">
                          {card.title}
                        </p>

                        <h3 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                          {loading ? (
                            <span className="inline-block h-9 w-14 animate-pulse rounded bg-gray-200" />
                          ) : (
                            card.value.toLocaleString(
                              i18n.language === 'ne' ? 'ne-NP' : 'en-US'
                            )
                          )}
                        </h3>
                      </div>

                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.background}`}>
                        <Icon className={`h-6 w-6 ${card.color}`} strokeWidth={1.8} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* System Modules */}
          <section id="modules" className="mb-10">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">
                {t('admin.managementTitle')}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {t('admin.modulesDescription')}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {dashboardModules.map((module, index) => {
                const Icon = module.icon;

                return (
                  <div
                    key={index}
                    className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-md"
                  >
                    <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${module.background}`}>
                      <Icon className={`h-6 w-6 ${module.color}`} strokeWidth={1.8} />
                    </div>

                    <h3 className="text-base font-bold text-gray-900">
                      {module.title}
                    </h3>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                      {module.description}
                    </p>

                    {module.available ? (
                      <a
                        href={module.link}
                        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0B6E5B] hover:gap-3"
                      >
                        {t('admin.accessModule')}
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    ) : (
                      <span className="mt-5 inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
                        {t('admin.comingSoon')}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Pharmacy Applications */}
          <section id="applications" className="mb-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
                  <Bell className="h-5 w-5 text-[#0B6E5B]" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {t('admin.newApplications')}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {t('admin.newApplicationsDescription')}
                  </p>
                </div>

                {!applicationsLoading && pendingApplications.length > 0 && (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-red-100 px-2 text-xs font-bold text-red-700">
                    {pendingApplications.length}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={refreshApplications}
                disabled={applicationsLoading}
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    applicationsLoading ? 'animate-spin' : ''
                  }`}
                />
                {t('admin.refreshApplications')}
              </button>
            </div>

            {applicationsError && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-700">
                  {applicationsError}
                </p>

                <button
                  type="button"
                  onClick={refreshApplications}
                  disabled={applicationsLoading}
                  className="text-sm font-semibold text-red-700 underline disabled:opacity-50"
                >
                  {t('admin.tryAgain')}
                </button>
              </div>
            )}

            {applicationsLoading ? (
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 w-1/3 rounded bg-gray-200" />
                  <div className="h-4 w-2/3 rounded bg-gray-200" />
                  <div className="h-10 w-32 rounded bg-gray-200" />
                </div>
              </div>
            ) : !applicationsError && pendingApplications.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center shadow-sm">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                  <Bell className="h-6 w-6 text-gray-400" />
                </div>

                <h3 className="font-semibold text-gray-700">
                  {t('admin.noNewApplications')}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {t('admin.noNewApplicationsDescription')}
                </p>
              </div>
            ) : (
              !applicationsError && (
                <div className="space-y-4">
                  {pendingApplications.map((application) => (
                    <div
                      key={application.id}
                      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50">
                            <Building2 className="h-5 w-5 text-[#0B6E5B]" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-gray-900">
                                {application.pharmacyName}
                              </h3>

                              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                {t('admin.pendingBadge')}
                              </span>
                            </div>

                            <p className="mt-1 text-sm text-gray-600">
                              {t('admin.owner')}: {application.ownerName}
                            </p>

                            <p className="mt-1 break-all text-sm text-gray-500">
                              {application.email}
                            </p>

                            {application.phone && (
                              <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                                <Phone className="h-4 w-4 shrink-0" />
                                <span>{application.phone}</span>
                              </div>
                            )}

                            {application.address && (
                              <div className="mt-2 flex items-start gap-2 text-sm text-gray-500">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>{application.address}</span>
                              </div>
                            )}

                            {application.registrationNumber && (
                              <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                                <Hash className="h-4 w-4 shrink-0" />
                                <span>
                                  {t('admin.registrationNumber')}:{' '}
                                  {application.registrationNumber}
                                </span>
                              </div>
                            )}

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                              <CalendarDays className="h-4 w-4" />
                              <span>
                                {t('admin.submittedOn')}:{' '}
                                {formatDate(application.submittedAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <Link
                          to={`/admin/pharmacy-applications/${application.id}`}
                          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#0B6E5B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#095747]"
                        >
                          {t('admin.reviewApplication')}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </section>

          {/* Admin Information */}
          <section id="admin-info" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
                <ShieldCheck className="h-6 w-6 text-[#0B6E5B]" />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  {t('admin.adminPortal')}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {t('admin.portalDescription')}
                </p>
              </div>
            </div>
          </section>

          <footer className="mt-8 border-t border-gray-200 py-5 text-center text-xs text-gray-400">
            MediFind Nepal Admin Panel
          </footer>

        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

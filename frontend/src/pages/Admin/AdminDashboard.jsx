
import { useEffect, useState, useCallback, useMemo } from 'react';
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
  ArrowRight,
  CalendarDays,
  Phone,
  MapPin,
  Hash,
  Pill,
  BarChart3,
  Menu,
  X,
  LogOut,
  ChevronRight,
  Activity,
  FileCheck2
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');

  const isNepali = i18n.language.startsWith('ne');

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

  const fetchDashboardStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login');
        return false;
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

      setStatistics((previous) => ({
        ...previous,
        ...result.data
      }));

      return true;
    } catch (err) {
      console.error('Dashboard statistics error:', err);
      setError(err.message || t('admin.statisticsError'));
      return false;
    } finally {
      setLoading(false);
    }
  }, [navigate, t]);

  const fetchPendingApplications = useCallback(async () => {
    try {
      setApplicationsLoading(true);
      setApplicationsError('');

      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login');
        return false;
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
        throw new Error(
          result.message || t('admin.applicationsError')
        );
      }

      setPendingApplications(
        Array.isArray(result.data) ? result.data : []
      );

      return true;
    } catch (err) {
      console.error('Pending applications error:', err);
      setApplicationsError(
        err.message || t('admin.applicationsError')
      );
      return false;
    } finally {
      setApplicationsLoading(false);
    }
  }, [navigate, t]);

  const refreshDashboard = useCallback(async () => {
    const results = await Promise.all([
      fetchDashboardStatistics(),
      fetchPendingApplications()
    ]);

    if (results.every(Boolean)) {
      setLastChecked(new Date());
    }
  }, [fetchDashboardStatistics, fetchPendingApplications]);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  const refreshStatistics = async () => {
    const success = await fetchDashboardStatistics();

    if (success) {
      setLastChecked(new Date());
    }
  };

  const refreshApplications = async () => {
    const success = await fetchPendingApplications();

    if (success) {
      setLastChecked(new Date());
    }
  };

  const formatDate = (date) => {
    if (!date) return '-';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '-';

    return parsedDate.toLocaleDateString(
      isNepali ? 'ne-NP' : 'en-US',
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
      isNepali ? 'ne-NP' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    );
  };

  const formatNumber = (value) => {
    return Number(value || 0).toLocaleString(
      isNepali ? 'ne-NP' : 'en-US'
    );
  };

  const currentDate = new Date().toLocaleDateString(
    isNepali ? 'ne-NP' : 'en-US',
    {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }
  );

  const statisticsCards = [
    {
      title: t('admin.totalApplications'),
      value: statistics.totalApplications,
      icon: ClipboardList,
      iconStyle: 'bg-slate-100 text-slate-700',
      accent: 'border-l-slate-500'
    },
    {
      title: t('admin.pendingApplications'),
      value: statistics.pendingApplications,
      icon: Clock,
      iconStyle: 'bg-amber-50 text-amber-600',
      accent: 'border-l-amber-500'
    },
    {
      title: t('admin.underReviewApplications'),
      value: statistics.underReviewApplications,
      icon: RefreshCw,
      iconStyle: 'bg-blue-50 text-blue-600',
      accent: 'border-l-blue-500'
    },
    {
      title: t('admin.approvedApplications'),
      value: statistics.approvedApplications,
      icon: CheckCircle,
      iconStyle: 'bg-emerald-50 text-emerald-600',
      accent: 'border-l-emerald-500'
    },
    {
      title: t('admin.rejectedApplications'),
      value: statistics.rejectedApplications,
      icon: XCircle,
      iconStyle: 'bg-red-50 text-red-600',
      accent: 'border-l-red-500'
    },
    {
      title: t('admin.overdueApplications'),
      value: statistics.overdueApplications,
      icon: AlertTriangle,
      iconStyle: 'bg-orange-50 text-orange-600',
      accent: 'border-l-orange-500'
    }
  ];

  const statusOverview = useMemo(() => {
    const items = [
      {
        label: t('admin.pendingApplications'),
        value: Number(statistics.pendingApplications || 0),
        color: 'bg-amber-500',
        bgStyle: 'bg-amber-50',
        textColor: 'text-amber-700',
        icon: Clock
      },
      {
        label: t('admin.underReviewApplications'),
        value: Number(statistics.underReviewApplications || 0),
        color: 'bg-blue-500',
        bgStyle: 'bg-blue-50',
        textColor: 'text-blue-700',
        icon: RefreshCw
      },
      {
        label: t('admin.approvedApplications'),
        value: Number(statistics.approvedApplications || 0),
        color: 'bg-emerald-500',
        bgStyle: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        icon: CheckCircle
      },
      {
        label: t('admin.rejectedApplications'),
        value: Number(statistics.rejectedApplications || 0),
        color: 'bg-red-500',
        bgStyle: 'bg-red-50',
        textColor: 'text-red-700',
        icon: XCircle
      }
    ];

    const total = items.reduce((sum, item) => sum + item.value, 0);

    return {
      items: items.map((item) => ({
        ...item,
        percentage: total > 0
          ? (item.value / total) * 100
          : 0
      })),
      total
    };
  }, [statistics, t]);

  const dashboardModules = [
    {
      title: t('admin.pharmacyApplications'),
      description: t('admin.pharmacyDescription'),
      icon: Building2,
      available: true,
      link: '#applications',
      iconStyle: 'bg-teal-50 text-[#0B6E5B]'
    },
    {
      title: t('admin.pharmacyManagement', {
        defaultValue: 'Pharmacy Management'
      }),
      description: t('admin.pharmacyManagementDescription', {
        defaultValue: 'Manage registered pharmacy accounts.'
      }),
      icon: ShieldCheck,
      available: false,
      iconStyle: 'bg-blue-50 text-blue-600'
    },
    {
      title: t('admin.userManagement'),
      description: t('admin.userDescription'),
      icon: Users,
      available: false,
      iconStyle: 'bg-violet-50 text-violet-600'
    },
    {
      title: t('admin.medicineManagement', {
        defaultValue: 'Medicine Management'
      }),
      description: t('admin.medicineManagementDescription', {
        defaultValue: 'Manage medicine information and records.'
      }),
      icon: Pill,
      available: false,
      iconStyle: 'bg-emerald-50 text-emerald-600'
    },
    {
      title: t('admin.reports', {
        defaultValue: 'Reports and Analytics'
      }),
      description: t('admin.reportsDescription', {
        defaultValue: 'View platform reports and statistics.'
      }),
      icon: BarChart3,
      available: false,
      iconStyle: 'bg-orange-50 text-orange-600'
    },
    {
      title: t('admin.settings', {
        defaultValue: 'Settings'
      }),
      description: t('admin.settingsDescription', {
        defaultValue: 'Manage administrator settings.'
      }),
      icon: Settings,
      available: false,
      iconStyle: 'bg-slate-100 text-slate-600'
    }
  ];

  const navigationItems = [
    {
      label: t('admin.dashboard'),
      href: '#dashboard',
      icon: LayoutDashboard,
      id: 'dashboard'
    },
    {
      label: t('admin.statisticsTitle'),
      href: '#statistics',
      icon: BarChart3,
      id: 'statistics'
    },
    {
      label: t('admin.pharmacyApplications'),
      href: '#applications',
      icon: Building2,
      id: 'applications'
    },
    {
      label: t('admin.managementTitle'),
      href: '#modules',
      icon: Settings,
      id: 'modules'
    }
  ];

  const handleNavigation = (section) => {
    setActiveSection(section);
    setMenuOpen(false);
  };

  const isRefreshing = loading || applicationsLoading;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-gray-100 px-6 py-6">
        <Link
          to="/admin-dashboard"
          onClick={() => handleNavigation('dashboard')}
          className="flex items-center gap-3"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B6E5B] shadow-sm shadow-teal-900/10">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>

          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight text-[#0F2E3D]">
              MediFind Nepal
            </h1>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-gray-400">
              {t('admin.adminPortal')}
            </p>
          </div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
          {t('admin.managementTitle')}
        </p>

        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleNavigation(item.id)}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#EAF5F1] text-[#0B6E5B]'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-[#0F2E3D]'
                }`}
              >
                {isActive && (
                  <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#0B6E5B]" />
                )}

                <Icon
                  className={`h-[19px] w-[19px] shrink-0 ${
                    isActive
                      ? 'text-[#0B6E5B]'
                      : 'text-gray-400 group-hover:text-[#0B6E5B]'
                  }`}
                  strokeWidth={1.9}
                />

                <span className="flex-1">{item.label}</span>

                {isActive && (
                  <ChevronRight className="h-4 w-4" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
          {t('admin.managementTitle')}
        </div>

        <div className="space-y-1">
          <a
            href="#applications"
            onClick={() => handleNavigation('applications')}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-500 transition hover:bg-gray-50 hover:text-[#0B6E5B]"
          >
            <FileCheck2 className="h-[19px] w-[19px] text-gray-400" />
            <span className="flex-1">
              {t('admin.pharmacyApplications')}
            </span>
          </a>

          <a
            href="#modules"
            onClick={() => handleNavigation('modules')}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-500 transition hover:bg-gray-50 hover:text-[#0B6E5B]"
          >
            <Settings className="h-[19px] w-[19px] text-gray-400" />
            <span className="flex-1">
              {t('admin.settings', { defaultValue: 'Settings' })}
            </span>
          </a>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E1F0EA] bg-[#F4FAF8] p-4">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
            <ShieldCheck className="h-5 w-5 text-[#0B6E5B]" />
          </div>

          <p className="text-sm font-bold text-[#0F2E3D]">
            {t('admin.adminPortal')}
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-500">
            {t('admin.portalDescription')}
          </p>
        </div>
      </div>

      <div className="border-t border-gray-100 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E2F1EB]">
            <ShieldCheck className="h-[18px] w-[18px] text-[#0B6E5B]" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0F2E3D]">
              {t('admin.adminPortal')}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {t('admin.activeSession', {
                defaultValue: 'Active Session'
              })}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
        >
          <LogOut className="h-[18px] w-[18px]" />
          {t('admin.logout')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-gray-800">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-gray-100 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-[#0F2E3D]/50 backdrop-blur-[2px]"
          />

          <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-gray-100 bg-white shadow-2xl">
            <div className="absolute right-3 top-4 z-10">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-[#0B6E5B]"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:ml-[260px]">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 backdrop-blur-md">
          <div className="flex min-h-[76px] items-center justify-between gap-4 px-5 sm:px-8 xl:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:border-[#0B6E5B] hover:text-[#0B6E5B] lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <div className="mb-1 hidden items-center gap-2 text-[11px] font-medium text-gray-400 sm:flex">
                  <span>MediFind Nepal</span>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-[#0B6E5B]">
                    {t('admin.adminPortal')}
                  </span>
                </div>

                <h1 className="truncate text-lg font-bold text-[#0F2E3D] sm:text-xl">
                  {t('admin.dashboard')}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-2 text-xs text-gray-500 xl:flex">
                <CalendarDays className="h-4 w-4 text-[#0B6E5B]" />
                <span>{currentDate}</span>
              </div>

              <div className="hidden h-7 w-px bg-gray-200 xl:block" />

              <div className="flex items-center rounded-xl border border-gray-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => changeLanguage('en')}
                  aria-pressed={i18n.language === 'en'}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    i18n.language === 'en'
                      ? 'bg-[#0B6E5B] text-white shadow-sm'
                      : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  EN
                </button>

                <button
                  type="button"
                  onClick={() => changeLanguage('ne')}
                  aria-pressed={isNepali}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    isNepali
                      ? 'bg-[#0B6E5B] text-white shadow-sm'
                      : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  ने
                </button>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="hidden items-center gap-2 rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:flex"
              >
                <LogOut className="h-4 w-4" />
                {t('admin.logout')}
              </button>
            </div>
          </div>
        </header>

        <main
          id="dashboard"
          className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9 xl:px-10"
        >
          {/* Page Introduction */}
          <section className="mb-8">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#DCEDE5] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0B6E5B]">
                  <Activity className="h-3.5 w-3.5" />
                  {t('admin.adminPortal')}
                </div>

                <h2 className="text-2xl font-bold tracking-tight text-[#0F2E3D] sm:text-3xl">
                  {t('admin.welcome')}
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                  {t('admin.description')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    {t('admin.lastChecked')}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0F2E3D]">
                    {formatLastChecked(lastChecked)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={refreshDashboard}
                  disabled={isRefreshing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B6E5B] px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-900/10 transition hover:bg-[#095746] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      isRefreshing ? 'animate-spin' : ''
                    }`}
                  />
                  {t('admin.refresh')}
                </button>
              </div>
            </div>
          </section>

          {/* Statistics Overview */}
          <section id="statistics" className="mb-8 scroll-mt-24">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F2E3D] sm:text-xl">
                  {t('admin.statisticsTitle')}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {t('admin.statisticsDescription')}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {t('admin.adminPortal')}
              </span>
            </div>

            {error && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>

                <button
                  type="button"
                  onClick={refreshStatistics}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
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
                    className={`group relative overflow-hidden rounded-2xl border border-gray-100 border-l-[3px] ${card.accent} bg-white p-5 shadow-[0_2px_10px_rgba(15,46,61,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-500 sm:text-sm">
                          {card.title}
                        </p>

                        <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#0F2E3D]">
                          {loading ? (
                            <span className="inline-block h-9 w-16 animate-pulse rounded-lg bg-gray-100" />
                          ) : (
                            formatNumber(card.value)
                          )}
                        </h3>
                      </div>

                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconStyle}`}>
                        <Icon className="h-5 w-5" strokeWidth={1.9} />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3">
                      <span className="text-[11px] font-medium text-gray-400">
                        {t('admin.adminPortal')}
                      </span>
                      <span className="h-1.5 w-8 rounded-full bg-gray-100 transition group-hover:bg-[#B9DCCE]" />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Application Status Overview */}
          <section className="mb-8 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_2px_10px_rgba(15,46,61,0.03)] sm:p-6">
              <div className="mb-6 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0F2E3D] sm:text-lg">
                    {t('admin.applicationStatusOverview', {
                      defaultValue: 'Application Status Overview'
                    })}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {t('admin.applicationStatusDescription', {
                      defaultValue: 'Distribution of pharmacy applications by status.'
                    })}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F4FAF8] p-2.5">
                  <BarChart3 className="h-5 w-5 text-[#0B6E5B]" />
                </div>
              </div>

              <div className="mb-6">
                <div className="mb-2 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-gray-400">
                      {t('admin.totalApplications')}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#0F2E3D]">
                      {loading ? '—' : formatNumber(statistics.totalApplications)}
                    </p>
                  </div>

                  <span className="text-[11px] font-medium text-gray-400">
                    {t('admin.statisticsTitle')}
                  </span>
                </div>

                <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
                  {statusOverview.items.map((item) => (
                    <div
                      key={item.label}
                      className={`${item.color} transition-all duration-500`}
                      style={{ width: `${item.percentage}%` }}
                      title={`${item.label}: ${item.value}`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                {statusOverview.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.bgStyle}`}>
                        <Icon className={`h-4 w-4 ${item.textColor}`} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-medium text-gray-600">
                            {item.label}
                          </p>
                          <p className="text-sm font-bold text-[#0F2E3D]">
                            {loading ? '—' : formatNumber(item.value)}
                          </p>
                        </div>

                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{
                              width: loading ? '0%' : `${item.percentage}%`
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col rounded-2xl border border-[#DCEDE5] bg-[#F0F8F4] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0B6E5B]">
                    <ShieldCheck className="h-3 w-3" />
                    {t('admin.adminPortal')}
                  </span>

                  <h2 className="mt-4 text-lg font-bold leading-7 text-[#0F2E3D]">
                    {t('admin.pharmacyApplications')}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {t('admin.newApplicationsDescription')}
                  </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                  <Building2 className="h-5 w-5 text-[#0B6E5B]" />
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-white bg-white/80 p-4">
                <p className="text-xs font-medium text-gray-500">
                  {t('admin.pendingApplications')}
                </p>
                <div className="mt-1 flex items-end justify-between gap-3">
                  <p className="text-3xl font-bold text-[#0F2E3D]">
                    {loading ? '—' : formatNumber(statistics.pendingApplications)}
                  </p>
                  <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                    {t('admin.pendingBadge')}
                  </span>
                </div>
              </div>

              <a
                href="#applications"
                onClick={() => setActiveSection('applications')}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B6E5B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#095746]"
              >
                {t('admin.accessModule', {
                  defaultValue: 'View Applications'
                })}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </section>

          {/* Management Modules */}
          <section id="modules" className="mb-9 scroll-mt-24">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#0F2E3D] sm:text-xl">
                {t('admin.managementTitle')}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {t('admin.modulesDescription', {
                  defaultValue: 'Access the main management areas of the platform.'
                })}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {dashboardModules.map((module) => {
                const Icon = module.icon;

                return (
                  <div
                    key={module.title}
                    className="group flex min-h-[190px] flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_2px_10px_rgba(15,46,61,0.03)] transition duration-200 hover:-translate-y-0.5 hover:border-[#DCEDE5] hover:shadow-md"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${module.iconStyle}`}>
                        <Icon className="h-5 w-5" strokeWidth={1.9} />
                      </div>

                      {module.available ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                          {t('admin.available', {
                            defaultValue: 'Available'
                          })}
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold text-gray-500">
                          {t('admin.comingSoon', {
                            defaultValue: 'Coming Soon'
                          })}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-[#0F2E3D]">
                      {module.title}
                    </h3>

                    <p className="mt-2 flex-1 text-xs leading-5 text-gray-500">
                      {module.description}
                    </p>

                    {module.available ? (
                      <a
                        href={module.link}
                        onClick={() => setActiveSection('applications')}
                        className="mt-4 inline-flex items-center gap-2 border-t border-gray-100 pt-4 text-xs font-bold text-[#0B6E5B] transition group-hover:gap-3"
                      >
                        {t('admin.accessModule', {
                          defaultValue: 'View Applications'
                        })}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <div className="mt-4 border-t border-gray-100 pt-4">
                        <span className="text-[11px] font-medium text-gray-400">
                          {t('admin.moduleUnavailable', {
                            defaultValue: 'Module not available yet'
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Pending Pharmacy Applications */}
          <section id="applications" className="mb-9 scroll-mt-24">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <h2 className="text-lg font-bold text-[#0F2E3D] sm:text-xl">
                    {t('admin.newApplications')}
                  </h2>

                  {!applicationsLoading && !applicationsError && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                      {formatNumber(pendingApplications.length)}
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-500">
                  {t('admin.newApplicationsDescription')}
                </p>
              </div>

              <button
                type="button"
                onClick={refreshApplications}
                disabled={applicationsLoading}
                className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-[#0B6E5B] hover:text-[#0B6E5B] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    applicationsLoading ? 'animate-spin' : ''
                  }`}
                />
                {t('admin.refreshApplications')}
              </button>
            </div>

            {applicationsError && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
                  <p className="text-sm text-red-700">
                    {applicationsError}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={refreshApplications}
                  disabled={applicationsLoading}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  {t('admin.tryAgain')}
                </button>
              </div>
            )}

            {applicationsLoading ? (
              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-5 py-4">
                  <div className="h-4 w-48 animate-pulse rounded bg-gray-100" />
                </div>

                <div className="space-y-5 p-5">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex gap-4">
                      <div className="h-11 w-11 animate-pulse rounded-xl bg-gray-100" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
                        <div className="h-3 w-2/3 animate-pulse rounded bg-gray-100" />
                        <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : !applicationsError && pendingApplications.length === 0 ? (
              <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0F8F4]">
                  <Building2 className="h-6 w-6 text-[#0B6E5B]" />
                </div>

                <h3 className="text-base font-bold text-[#0F2E3D]">
                  {t('admin.noNewApplications')}
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                  {t('admin.noNewApplicationsDescription')}
                </p>
              </div>
            ) : (
              !applicationsError && (
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_2px_10px_rgba(15,46,61,0.03)]">
                  <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                    <div>
                      <h3 className="text-sm font-bold text-[#0F2E3D]">
                        {t('admin.pharmacyApplications')}
                      </h3>
                      <p className="mt-1 text-xs text-gray-400">
                        {t('admin.pendingApplications')}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 self-start rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      {t('admin.pendingBadge')}
                    </div>
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[850px] text-left">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/70">
                          <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t('admin.pharmacyApplications')}
                          </th>
                          <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t('admin.owner')}
                          </th>
                          <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t('admin.submittedOn')}
                          </th>
                          <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t('admin.pendingBadge')}
                          </th>
                          <th className="px-6 py-3.5 text-right text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t('admin.reviewApplication')}
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {pendingApplications.map((application) => (
                          <tr
                            key={application.id}
                            className="transition hover:bg-[#FAFCFB]"
                          >
                            <td className="px-6 py-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5F1]">
                                  <Building2 className="h-5 w-5 text-[#0B6E5B]" />
                                </div>

                                <div className="min-w-0">
                                  <p className="max-w-[230px] truncate text-sm font-bold text-[#0F2E3D]">
                                    {application.pharmacyName}
                                  </p>
                                  <p className="mt-1 max-w-[230px] truncate text-xs text-gray-500">
                                    {application.email}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <p className="text-sm font-medium text-gray-700">
                                {application.ownerName || '-'}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {application.phone || '-'}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <p className="text-xs font-medium text-gray-600">
                                {formatDate(application.submittedAt)}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1.5 text-[10px] font-bold text-amber-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                {t('admin.pendingBadge')}
                              </span>
                            </td>

                            <td className="px-6 py-4 text-right">
                              <Link
                                to={`/admin/pharmacy-applications/${application.id}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEDE5] bg-white px-3 py-2 text-xs font-bold text-[#0B6E5B] transition hover:border-[#0B6E5B] hover:bg-[#F4FAF8]"
                              >
                                {t('admin.reviewApplication')}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Application Cards */}
                  <div className="divide-y divide-gray-100 md:hidden">
                    {pendingApplications.map((application) => (
                      <div key={application.id} className="p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5F1]">
                            <Building2 className="h-5 w-5 text-[#0B6E5B]" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="break-words text-sm font-bold text-[#0F2E3D]">
                                {application.pharmacyName}
                              </h3>

                              <span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-700">
                                {t('admin.pendingBadge')}
                              </span>
                            </div>

                            <p className="mt-1 break-all text-xs text-gray-500">
                              {application.email}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 grid gap-3 rounded-xl bg-gray-50 p-3 sm:grid-cols-2">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                              {t('admin.owner')}
                            </p>
                            <p className="mt-1 text-xs font-medium text-gray-700">
                              {application.ownerName || '-'}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                              {t('admin.submittedOn')}
                            </p>
                            <p className="mt-1 text-xs font-medium text-gray-700">
                              {formatDate(application.submittedAt)}
                            </p>
                          </div>

                          {application.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-3.5 w-3.5 text-[#0B6E5B]" />
                              <span className="text-xs text-gray-600">
                                {application.phone}
                              </span>
                            </div>
                          )}

                          {application.registrationNumber && (
                            <div className="flex items-center gap-2">
                              <Hash className="h-3.5 w-3.5 text-[#0B6E5B]" />
                              <span className="break-all text-xs text-gray-600">
                                {application.registrationNumber}
                              </span>
                            </div>
                          )}

                          {application.address && (
                            <div className="flex items-start gap-2 sm:col-span-2">
                              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B6E5B]" />
                              <span className="text-xs leading-5 text-gray-600">
                                {application.address}
                              </span>
                            </div>
                          )}
                        </div>

                        <Link
                          to={`/admin/pharmacy-applications/${application.id}`}
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B6E5B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#095746]"
                        >
                          {t('admin.reviewApplication')}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}
          </section>

          {/* Admin Session Information */}
          <section className="rounded-2xl border border-[#DCEDE5] bg-white p-5 shadow-[0_2px_10px_rgba(15,46,61,0.03)] sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF5F1]">
                  <ShieldCheck className="h-5 w-5 text-[#0B6E5B]" />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#0F2E3D]">
                    {t('admin.adminPortal')}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    {t('admin.portalDescription')}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700 sm:self-center">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {t('admin.activeSession', {
                  defaultValue: 'Active Session'
                })}
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="mt-8 border-t border-[#183F50] bg-[#0C2D3E] text-white">
          <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-3 px-5 py-6 text-center sm:flex-row sm:px-8 sm:text-left xl:px-10">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>

              <div>
                <p className="text-sm font-bold">MediFind Nepal</p>
                <p className="mt-0.5 text-[11px] text-gray-300">
                  {t('admin.adminPortal')}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-gray-300">
              © {new Date().getFullYear()} MediFind Nepal. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminDashboard;

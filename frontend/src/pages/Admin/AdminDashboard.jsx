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
  FileCheck2,
  UserCheck,
  UserX,
  Store,
  Search,
  Bell,
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const INITIAL_STATISTICS = {
  totalApplications: 0,
  pendingApplications: 0,
  underReviewApplications: 0,
  approvedApplications: 0,
  rejectedApplications: 0,
  overdueApplications: 0,
  totalPatients: 0,
  activePatients: 0,
  suspendedPatients: 0,
  totalPharmacies: 0,
  activePharmacies: 0,
  suspendedPharmacies: 0,
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [statistics, setStatistics] = useState(INITIAL_STATISTICS);
  const [pendingApplications, setPendingApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');
  const [lastChecked, setLastChecked] = useState(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');

  const currentLanguage = i18n.language?.startsWith('ne') ? 'ne' : 'en';

  const token = localStorage.getItem('token');

  // Translation helper with English fallback (prevents raw keys like admin.reports)
  const tr = (key, fallback) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  // --------------------------------------------------
  // LANGUAGE
  // --------------------------------------------------

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    localStorage.setItem('appLanguage', language);
  };

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('rememberMe');

    navigate('/login');
  };

  // --------------------------------------------------
  // AUTH HEADERS
  // --------------------------------------------------

  const getHeaders = () => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  });

  // --------------------------------------------------
  // FETCH DASHBOARD STATISTICS
  // --------------------------------------------------

  const fetchDashboardStatistics = useCallback(async () => {
    const response = await fetch(
      `${API_BASE_URL}/admin/dashboard/statistics`,
      {
        method: 'GET',
        headers: getHeaders(),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || tr('admin.statisticsError', 'Failed to load statistics')
      );
    }

    if (result.data) {
      setStatistics((previous) => ({
        ...previous,
        ...result.data,
      }));
    }
  }, [token, t]);

  // --------------------------------------------------
  // FETCH PENDING PHARMACY APPLICATIONS
  // --------------------------------------------------

  const fetchPendingApplications = useCallback(async () => {
    try {
      setApplicationsLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/admin/pharmacies/pending`,
        {
          method: 'GET',
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || tr('admin.applicationsError', 'Failed to load applications')
        );
      }

      const applications =
        result.data?.applications ||
        result.data ||
        result.applications ||
        [];

      setPendingApplications(
        Array.isArray(applications) ? applications : []
      );
    } finally {
      setApplicationsLoading(false);
    }
  }, [token, t]);

  // --------------------------------------------------
  // REFRESH DASHBOARD
  // --------------------------------------------------

  const refreshDashboard = useCallback(async () => {
    try {
      setError('');
      setRefreshing(true);

      await Promise.all([
        fetchDashboardStatistics(),
        fetchPendingApplications(),
      ]);

      setLastChecked(new Date());
    } catch (err) {
      console.error('Dashboard refresh error:', err);
      setError(err.message || tr('admin.refreshError', 'Failed to refresh dashboard'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchDashboardStatistics, fetchPendingApplications, t]);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    refreshDashboard();
  }, [token, navigate, refreshDashboard]);

  // --------------------------------------------------
  // FORMATTING HELPERS
  // --------------------------------------------------

  const formatNumber = (number) => {
    return new Intl.NumberFormat(
      currentLanguage === 'ne' ? 'ne-NP' : 'en-US'
    ).format(number || 0);
  };

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString(
      currentLanguage === 'ne' ? 'ne-NP' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }
    );
  };

  const formatTime = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleTimeString(
      currentLanguage === 'ne' ? 'ne-NP' : 'en-US',
      {
        hour: '2-digit',
        minute: '2-digit',
      }
    );
  };

  // --------------------------------------------------
  // ACCOUNT STATISTICS CARDS
  // --------------------------------------------------

  const accountCards = [
    {
      title: tr('admin.totalPatients', 'Total Patients'),
      value: statistics.totalPatients,
      icon: Users,
      description: tr('admin.registeredAccounts', 'Registered accounts'),
      iconClass: 'bg-teal-50 text-[#0B6E5B]',
      borderClass: 'border-gray-100',
    },
    {
      title: tr('admin.activePatients', 'Active Patients'),
      value: statistics.activePatients,
      icon: UserCheck,
      description: tr('admin.activeAccounts', 'Active accounts'),
      iconClass: 'bg-emerald-50 text-emerald-700',
      borderClass: 'border-gray-100',
    },
    {
      title: tr('admin.suspendedPatients', 'Suspended Patients'),
      value: statistics.suspendedPatients,
      icon: UserX,
      description: tr('admin.suspendedAccounts', 'Suspended accounts'),
      iconClass: 'bg-rose-50 text-rose-700',
      borderClass: 'border-gray-100',
    },
    {
      title: tr('admin.totalPharmacies', 'Total Pharmacies'),
      value: statistics.totalPharmacies,
      icon: Store,
      description: tr('admin.registeredAccounts', 'Registered accounts'),
      iconClass: 'bg-teal-50 text-[#0B6E5B]',
      borderClass: 'border-gray-100',
    },
    {
      title: tr('admin.activePharmacies', 'Active Pharmacies'),
      value: statistics.activePharmacies,
      icon: ShieldCheck,
      description: tr('admin.activeAccounts', 'Active accounts'),
      iconClass: 'bg-emerald-50 text-emerald-700',
      borderClass: 'border-gray-100',
    },
    {
      title: tr('admin.suspendedPharmacies', 'Suspended Pharmacies'),
      value: statistics.suspendedPharmacies,
      icon: AlertTriangle,
      description: tr('admin.suspendedAccounts', 'Suspended accounts'),
      iconClass: 'bg-amber-50 text-amber-700',
      borderClass: 'border-gray-100',
    },
  ];

  // --------------------------------------------------
  // APPLICATION STATISTICS CARDS
  // --------------------------------------------------

  const applicationCards = [
    {
      title: tr('admin.totalApplications', 'Total Applications'),
      value: statistics.totalApplications,
      icon: ClipboardList,
      iconClass: 'bg-gray-100 text-[#0F2E3D]',
    },
    {
      title: tr('admin.pending', 'Pending'),
      value: statistics.pendingApplications,
      icon: Clock,
      iconClass: 'bg-amber-50 text-amber-700',
    },
    {
      title: tr('admin.underReview', 'Under Review'),
      value: statistics.underReviewApplications,
      icon: Activity,
      iconClass: 'bg-teal-50 text-[#0B6E5B]',
    },
    {
      title: tr('admin.approved', 'Approved'),
      value: statistics.approvedApplications,
      icon: CheckCircle,
      iconClass: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: tr('admin.rejected', 'Rejected'),
      value: statistics.rejectedApplications,
      icon: XCircle,
      iconClass: 'bg-rose-50 text-rose-700',
    },
    {
      title: tr('admin.overdue', 'Overdue'),
      value: statistics.overdueApplications,
      icon: AlertTriangle,
      iconClass: 'bg-orange-50 text-orange-700',
    },
  ];

  // --------------------------------------------------
  // APPLICATION STATUS DISTRIBUTION
  // --------------------------------------------------

  const applicationStatus = useMemo(() => {
    const total = Number(statistics.totalApplications) || 0;

    const statuses = [
      {
        label: tr('admin.pending', 'Pending'),
        value: Number(statistics.pendingApplications) || 0,
        color: 'bg-amber-500',
      },
      {
        label: tr('admin.underReview', 'Under Review'),
        value: Number(statistics.underReviewApplications) || 0,
        color: 'bg-[#0B6E5B]',
      },
      {
        label: tr('admin.approved', 'Approved'),
        value: Number(statistics.approvedApplications) || 0,
        color: 'bg-emerald-500',
      },
      {
        label: tr('admin.rejected', 'Rejected'),
        value: Number(statistics.rejectedApplications) || 0,
        color: 'bg-rose-500',
      },
    ];

    return statuses.map((status) => ({
      ...status,
      percentage: total > 0 ? (status.value / total) * 100 : 0,
    }));
  }, [statistics, t]);

  // --------------------------------------------------
  // FILTER APPLICATIONS
  // --------------------------------------------------

  const filteredApplications = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return pendingApplications;

    return pendingApplications.filter((application) => {
      return [
        application.pharmacyName,
        application.ownerName,
        application.email,
        application.phone,
        application.registrationNumber,
        application.address,
      ].some((value) =>
        String(value || '').toLowerCase().includes(search)
      );
    });
  }, [pendingApplications, searchTerm]);

  // --------------------------------------------------
  // SIDEBAR NAVIGATION
  // --------------------------------------------------

  const navigationItems = [
    {
      label: tr('admin.dashboard', 'Dashboard'),
      icon: LayoutDashboard,
      section: 'dashboard',
      href: '/admin-dashboard',
    },
    {
      label: tr('admin.pharmacyApplications', 'Pharmacy Applications'),
      icon: ClipboardList,
      section: 'applications',
      href: '#applications',
    },
  ];

  const managementItems = [
    {
      label: tr('admin.userManagement', 'User Management'),
      icon: Users,
      section: 'patients',
      description: tr('admin.userDescription', 'Manage patient accounts'),
    },
    {
      label: tr('admin.pharmacyManagement', 'Pharmacy Management'),
      icon: Building2,
      section: 'pharmacies',
      description: tr('admin.pharmacyDescription', 'Manage pharmacies'),
    },
    {
      label: tr('admin.medicineManagement', 'Medicine Management'),
      icon: Pill,
      section: 'medicines',
      description: tr('admin.medicineDescription', 'Manage medicines'),
    },
    {
      label: tr('admin.reports', 'Reports'),
      icon: BarChart3,
      section: 'reports',
      description: tr('admin.reportsDescription', 'View platform reports'),
    },
    {
      label: tr('admin.settings', 'Settings'),
      icon: Settings,
      section: 'settings',
      description: tr('admin.settingsDescription', 'System settings'),
    },
  ];

  // --------------------------------------------------
  // SIDEBAR CONTENT
  // --------------------------------------------------

  const SidebarContent = () => (
    <div className="flex h-full w-full flex-col bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-gray-100 px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B6E5B] text-white shadow-sm">
          <Pill size={22} />
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-[#0F2E3D]">
            MediFind
          </h1>

          <p className="truncate text-xs font-medium text-gray-500">
            {tr('admin.adminPortal', 'Admin Portal')}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
          {tr('admin.overview', 'Overview')}
        </p>

        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.section;

            return (
              <a
                key={item.section}
                href={item.href}
                onClick={() => {
                  setActiveSection(item.section);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-teal-50 text-[#0B6E5B]'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-[#0F2E3D]'
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span>{item.label}</span>

                {active && (
                  <ChevronRight size={16} className="ml-auto shrink-0" />
                )}
              </a>
            );
          })}
        </nav>

        <p className="mb-3 mt-8 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
          {tr('admin.management', 'Management')}
        </p>

        <nav className="space-y-1">
          {managementItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.section}
                className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-[#0F2E3D]"
                title={item.description}
              >
                <Icon size={18} className="shrink-0 text-gray-400" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-gray-100 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#F4FAF8] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[#0B6E5B]">
            <ShieldCheck size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#0F2E3D]">
              {tr('admin.adminPortal', 'Admin Portal')}
            </p>

            <p className="text-xs leading-snug text-gray-500">
              {tr(
                'admin.portalDescription',
                'Your administrator account is successfully logged in.'
              )}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
        >
          <LogOut size={18} />
          {tr('admin.logout', 'Logout')}
        </button>
      </div>
    </div>
  );

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4FAF8]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-11 w-11 animate-spin rounded-full border-4 border-teal-100 border-t-[#0B6E5B]" />

          <p className="text-sm font-semibold text-gray-600">
            {tr('admin.loadingDashboard', 'Loading dashboard...')}
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // MAIN DASHBOARD
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#F4FAF8] text-gray-800">

      {/* MOBILE SIDEBAR */}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-[#0F2E3D]/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={tr('admin.closeMenu', 'Close menu')}
          />

          <aside className="absolute left-0 top-0 h-full w-[280px] bg-white shadow-2xl">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-5 z-10 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              aria-label={tr('admin.closeMenu', 'Close menu')}
            >
              <X size={20} />
            </button>

            <SidebarContent />
          </aside>
        </div>
      )}

      {/* DESKTOP SIDEBAR */}

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[280px] border-r border-gray-100 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* MAIN CONTENT */}

      <main className="min-h-screen lg:ml-[280px]">

        {/* HEADER */}

        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              aria-label={tr('admin.openMenu', 'Open menu')}
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs font-medium text-gray-400">
                MediFind Nepal / {tr('admin.adminPortal', 'Admin Portal')}
              </p>

              <h2 className="text-base font-bold text-[#0F2E3D] sm:text-lg">
                {tr('admin.dashboard', 'Dashboard')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 text-xs text-gray-500 md:flex">
              <Activity size={15} className="text-[#0B6E5B]" />
              <span>{tr('admin.systemOverview', 'System Overview')}</span>
            </div>

            <div className="flex items-center rounded-lg border border-gray-200 bg-white p-1">
              <button
                onClick={() => changeLanguage('en')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition ${
                  currentLanguage === 'en'
                    ? 'bg-[#0B6E5B] text-white'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {tr('language.english', 'English')}
              </button>

              <button
                onClick={() => changeLanguage('ne')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition ${
                  currentLanguage === 'ne'
                    ? 'bg-[#0B6E5B] text-white'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {tr('language.nepali', 'Nepali')}
              </button>
            </div>

            <button
              onClick={refreshDashboard}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />

              <span className="hidden sm:inline">
                {tr('admin.refresh', 'Refresh')}
              </span>
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 lg:hidden"
              aria-label={tr('admin.logout', 'Logout')}
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-7 sm:px-7 lg:px-9 lg:py-9">

          {/* PAGE INTRO */}

          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0B6E5B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0B6E5B]" />
                MediFind {tr('admin.administration', 'Administration')}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F2E3D] sm:text-3xl">
                {tr('admin.dashboard', 'Dashboard')}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                {tr(
                  'admin.description',
                  'Welcome to MediFind Nepal Admin Panel. Manage and monitor the platform from here.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <CalendarDays size={16} className="text-[#0B6E5B]" />

              <span>
                {lastChecked
                  ? `${tr('admin.lastUpdated', 'Last updated')}: ${formatTime(lastChecked)}`
                  : tr('admin.systemOverview', 'System Overview')}
              </span>
            </div>
          </section>

          {/* ERROR MESSAGE */}

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertTriangle size={19} className="mt-0.5 shrink-0" />

              <div className="flex-1">
                <p className="font-bold">
                  {tr('admin.updateFailed', 'Update failed')}
                </p>

                <p className="mt-1">{error}</p>
              </div>

              <button
                onClick={refreshDashboard}
                className="font-bold underline"
              >
                {tr('admin.retry', 'Retry')}
              </button>
            </div>
          )}

          {/* ACCOUNT OVERVIEW */}

          <section>
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-lg font-bold text-[#0F2E3D]">
                  {tr('admin.accountOverview', 'Account Overview')}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {tr(
                    'admin.accountOverviewDescription',
                    'Summary of patient and pharmacy accounts.'
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {accountCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className={`group rounded-xl border ${card.borderClass} bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-500">
                          {card.title}
                        </p>

                        <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F2E3D]">
                          {formatNumber(card.value)}
                        </h3>

                        <p className="mt-2 text-xs text-gray-400">
                          {card.description}
                        </p>
                      </div>

                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconClass}`}>
                        <Icon size={21} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* APPLICATION OVERVIEW */}

          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#0F2E3D]">
                {tr('admin.applicationOverview', 'Application Overview')}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {tr(
                  'admin.applicationOverviewDescription',
                  'Overview of pharmacy registration applications.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {applicationCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconClass}`}>
                        <Icon size={18} />
                      </div>
                    </div>

                    <p className="mt-4 text-xs font-semibold text-gray-500">
                      {card.title}
                    </p>

                    <p className="mt-1 text-2xl font-extrabold text-[#0F2E3D]">
                      {formatNumber(card.value)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* STATUS DISTRIBUTION */}

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[#0F2E3D]">
                    {tr('admin.applicationOverview', 'Application Overview')}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {tr('admin.applicationStatusDistribution', 'Application status distribution')}
                  </p>
                </div>

                <div className="rounded-lg bg-teal-50 p-2 text-[#0B6E5B]">
                  <BarChart3 size={19} />
                </div>
              </div>

              <div className="mt-7">
                <div className="mb-3 flex items-end justify-between">
                  <span className="text-sm text-gray-500">
                    {tr('admin.totalApplications', 'Total Applications')}
                  </span>

                  <span className="text-2xl font-extrabold text-[#0F2E3D]">
                    {formatNumber(statistics.totalApplications)}
                  </span>
                </div>

                <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
                  {applicationStatus.map((status) => (
                    <div
                      key={status.label}
                      className={`${status.color} transition-all duration-500`}
                      style={{ width: `${status.percentage}%` }}
                      title={`${status.label}: ${status.value}`}
                    />
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {applicationStatus.map((status) => (
                    <div key={status.label}>
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${status.color}`} />

                        <span className="text-xs font-medium text-gray-500">
                          {status.label}
                        </span>
                      </div>

                      <p className="ml-4 mt-2 text-lg font-bold text-[#0F2E3D]">
                        {formatNumber(status.value)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* PENDING APPLICATION HIGHLIGHT */}

            <div className="flex flex-col justify-between rounded-xl border border-teal-100 bg-gradient-to-br from-[#F4FAF8] to-white p-5 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-[#0B6E5B]">
                    <Bell size={21} />
                  </div>

                  <span className="rounded-full border border-teal-200 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0B6E5B]">
                    {tr('admin.actionRequired', 'Action Required')}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#0F2E3D]">
                  {tr('admin.pendingApplications', 'Pending Applications')}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {tr(
                    'admin.pendingApplicationsDescription',
                    'Applications waiting for your review.'
                  )}
                </p>

                <p className="mt-5 text-4xl font-extrabold text-[#0B6E5B]">
                  {formatNumber(statistics.pendingApplications)}
                </p>
              </div>

              <a
                href="#applications"
                onClick={() => setActiveSection('applications')}
                className="mt-6 flex items-center justify-between rounded-xl bg-[#0B6E5B] px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-800"
              >
                {tr('admin.reviewApplication', 'Review Application')}
                <ArrowRight size={17} />
              </a>
            </div>
          </section>

          {/* MANAGEMENT MODULES */}

          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#0F2E3D]">
                {tr('admin.management', 'Management')}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {tr(
                  'admin.managementDescription',
                  'Manage platform users, pharmacies, medicines and reports.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {managementItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.section}
                    className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B]">
                        <Icon size={21} />
                      </div>
                    </div>

                    <h3 className="mt-5 font-bold text-[#0F2E3D]">
                      {item.label}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-gray-500">
                      {item.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-xs font-semibold text-[#0B6E5B]">
                        {tr('admin.available', 'Available')}
                      </span>

                      <ChevronRight size={17} className="text-gray-300" />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* PENDING PHARMACY APPLICATIONS */}

          <section id="applications" className="scroll-mt-24">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-[#0F2E3D]">
                    {tr('admin.recentApplications', 'Recent Applications')}
                  </h2>

                  {pendingApplications.length > 0 && (
                    <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-[#0B6E5B]">
                      {formatNumber(pendingApplications.length)}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  {tr(
                    'admin.recentApplicationsDescription',
                    'Latest pharmacy applications pending review.'
                  )}
                </p>
              </div>

              <button
                onClick={fetchPendingApplications}
                disabled={applicationsLoading}
                className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={applicationsLoading ? 'animate-spin' : ''}
                />

                {tr('admin.refresh', 'Refresh')}
              </button>
            </div>

            {/* SEARCH */}

            <div className="mb-4 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
              <Search size={18} className="shrink-0 text-gray-400" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={tr('admin.searchApplications', 'Search applications...')}
                className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-xs font-semibold text-gray-400 hover:text-gray-700"
                >
                  {tr('admin.clear', 'Clear')}
                </button>
              )}
            </div>

            {/* DESKTOP TABLE */}

            <div className="hidden overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/80">
                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                        {tr('admin.pharmacyName', 'Pharmacy Name')}
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                        {tr('admin.owner', 'Owner')}
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                        {tr('admin.phone', 'Phone')}
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                        {tr('admin.registrationNumber', 'Registration No.')}
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                        {tr('admin.submitted', 'Submitted')}
                      </th>

                      <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                        {tr('admin.status', 'Status')}
                      </th>

                      <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wide text-gray-500">
                        {tr('admin.actions', 'Actions')}
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredApplications.map((application) => (
                      <tr
                        key={application.id}
                        className="transition hover:bg-gray-50/80"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B]">
                              <Building2 size={19} />
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[200px] truncate text-sm font-bold text-[#0F2E3D]">
                                {application.pharmacyName || '—'}
                              </p>

                              <p className="mt-1 max-w-[200px] truncate text-xs text-gray-400">
                                {application.email || '—'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-700">
                            {application.ownerName || '—'}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-sm text-gray-600">
                            {application.phone || '—'}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-xs font-semibold text-gray-600">
                            {application.registrationNumber || '—'}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-xs text-gray-500">
                            {formatDate(application.submittedAt)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                            <Clock size={12} />
                            {t(`admin.statuses.${application.status}`, {
                              defaultValue:
                                application.status || tr('admin.pending', 'Pending'),
                            })}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <Link
                            to={`/admin/pharmacy-applications/${application.id}`}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#0B6E5B] px-3 py-2 text-xs font-bold text-white transition hover:bg-teal-800"
                          >
                            {tr('admin.reviewApplication', 'Review')}
                            <ArrowRight size={14} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredApplications.length === 0 && (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                    <FileCheck2 size={22} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-gray-700">
                    {tr('admin.noApplications', 'No applications found')}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {tr('admin.noMatchingApplications', 'Try adjusting your search.')}
                  </p>
                </div>
              )}
            </div>

            {/* MOBILE APPLICATION CARDS */}

            <div className="space-y-3 md:hidden">
              {filteredApplications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B]">
                        <Building2 size={19} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#0F2E3D]">
                          {application.pharmacyName || '—'}
                        </h3>

                        <p className="mt-1 truncate text-xs text-gray-500">
                          {application.email || '—'}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                      {t(`admin.statuses.${application.status}`, {
                        defaultValue:
                          application.status || tr('admin.pending', 'Pending'),
                      })}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Users size={14} className="text-gray-400" />
                      <span>{application.ownerName || '—'}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone size={14} className="text-gray-400" />
                      <span>{application.phone || '—'}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Hash size={14} className="text-gray-400" />
                      <span>{application.registrationNumber || '—'}</span>
                    </div>

                    <div className="flex items-start gap-2 text-xs text-gray-600">
                      <MapPin size={14} className="mt-0.5 shrink-0 text-gray-400" />
                      <span>{application.address || '—'}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <CalendarDays size={14} className="text-gray-400" />
                      <span>{formatDate(application.submittedAt)}</span>
                    </div>
                  </div>

                  <Link
                    to={`/admin/pharmacy-applications/${application.id}`}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B6E5B] px-4 py-3 text-xs font-bold text-white transition hover:bg-teal-800"
                  >
                    {tr('admin.reviewApplication', 'Review Application')}
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ))}

              {filteredApplications.length === 0 && (
                <div className="rounded-xl border border-gray-100 bg-white px-5 py-12 text-center">
                  <FileCheck2 size={25} className="mx-auto text-gray-400" />

                  <p className="mt-3 text-sm font-semibold text-gray-700">
                    {tr('admin.noApplications', 'No applications found')}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* FOOTER */}

          <footer className="flex flex-col justify-between gap-2 border-t border-gray-200 py-5 text-xs text-gray-400 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} MediFind Nepal.{' '}
              {tr('admin.allRightsReserved', 'All rights reserved.')}
            </p>

            <p className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-[#0B6E5B]" />
              {tr('admin.adminPortal', 'Admin Portal')}
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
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

// Initial empty values for dashboard statistics before API loads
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

  // Dashboard statistics and pending application list state
  const [statistics, setStatistics] = useState(INITIAL_STATISTICS);
  const [pendingApplications, setPendingApplications] = useState([]);

  // Loading and refresh states
  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Error message and last refresh timestamp
  const [error, setError] = useState('');
  const [lastChecked, setLastChecked] = useState(null);

  // Mobile menu, active sidebar section and search input state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');

  // Notification state (Bell dropdown and real-time ready list)
  const [notifications, setNotifications] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const notificationRef = useRef(null);

  const currentLanguage = i18n.language?.startsWith('ne') ? 'ne' : 'en';
  const token = localStorage.getItem('token');

  // Translation helper: falls back to English label if i18n key is missing
  const tr = (key, fallback) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  // Close notification dropdown when user clicks outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Show a one-time login notification after admin logs in
  useEffect(() => {
    if (!token) return;
    setNotifications((prev) => {
      // Avoid duplicate login notification on re-render
      if (prev.some((n) => n.id === 'admin-login')) return prev;
      return [
        {
          id: 'admin-login',
          type: 'info',
          title: tr('admin.loggedInTitle', 'You have logged in'),
          message: tr(
            'admin.loggedInMessage',
            'Welcome back to MediFind Nepal Admin Portal.'
          ),
          time: new Date(),
          read: false,
          action: null,
        },
        ...prev,
      ];
    });
  }, [token]);

  /*
    REAL-TIME SOCKET.IO (Use this later when backend adds socket.io)
    Uncomment below and install socket.io-client. This will listen for live
    notifications pushed from the server and prepend them to the list.

    useEffect(() => {
      if (!token) return;
      // import { io } from 'socket.io-client';
      // const socket = io(import.meta.env.VITE_SOCKET_URL, {
      //   auth: { token },
      // });

      // socket.on('admin:notification', (payload) => {
      //   setNotifications((prev) => [
      //     {
      //       id: payload.id || `${Date.now()}-${Math.random()}`,
      //       type: payload.type || 'info',
      //       title: payload.title,
      //       message: payload.message,
      //       time: payload.time ? new Date(payload.time) : new Date(),
      //       read: false,
      //       action: payload.action || null,
      //     },
      //     ...prev,
      //   ]);
      // });

      // return () => socket.disconnect();
    }, [token]);
  */

  // Update notification list whenever real API statistics change
  useEffect(() => {
    setNotifications((prev) => {
      // Remove old statistics-based notifications before regenerating
      const withoutStats = prev.filter(
        (n) => !['stats-pending', 'stats-overdue', 'stats-suspended'].includes(n.id)
      );
      const generated = [];

      // Pending applications notification
      if (Number(statistics.pendingApplications) > 0) {
        generated.push({
          id: 'stats-pending',
          type: 'warning',
          title: tr('admin.pendingApplications', 'Pending Applications'),
          message: `${statistics.pendingApplications} ${tr(
            'admin.notificationsPending',
            'application(s) waiting for review.'
          )}`,
          time: new Date(),
          read: false,
          action: '#applications',
        });
      }

      // Overdue applications notification
      if (Number(statistics.overdueApplications) > 0) {
        generated.push({
          id: 'stats-overdue',
          type: 'danger',
          title: tr('admin.overdue', 'Overdue Applications'),
          message: `${statistics.overdueApplications} ${tr(
            'admin.notificationsOverdue',
            'application(s) are overdue.'
          )}`,
          time: new Date(),
          read: false,
          action: '#applications',
        });
      }

      // Suspended pharmacies notification
      if (Number(statistics.suspendedPharmacies) > 0) {
        generated.push({
          id: 'stats-suspended',
          type: 'warning',
          title: tr('admin.suspendedPharmacies', 'Suspended Pharmacies'),
          message: `${statistics.suspendedPharmacies} ${tr(
            'admin.notificationsSuspended',
            'pharmacy account(s) suspended.'
          )}`,
          time: new Date(),
          read: false,
          action: '#applications',
        });
      }

      // Keep login notification at top, then statistics notifications
      const login = withoutStats.filter((n) => n.id === 'admin-login');
      const others = withoutStats.filter((n) => n.id !== 'admin-login');
      return [...login, ...generated, ...others];
    });
  }, [statistics, t]);

  // Count how many notifications are unread for the bell badge
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Mark every notification as read
  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Mark a single notification as read by its id
  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  // Change app language and save preference
  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    localStorage.setItem('appLanguage', language);
  };

  // Logout: clear stored auth data and redirect to login page
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('rememberMe');
    navigate('/login');
  };

  // Build headers required for authenticated API requests
  const getHeaders = () => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  });

  // Fetch summary statistics from backend API
  const fetchDashboardStatistics = useCallback(async () => {
    const response = await fetch(
      `${API_BASE_URL}/admin/dashboard/statistics`,
      { method: 'GET', headers: getHeaders() }
    );
    const result = await response.json();
    if (!response.ok) {
      throw new Error(
        result.message || tr('admin.statisticsError', 'Failed to load statistics')
      );
    }
    if (result.data) {
      setStatistics((previous) => ({ ...previous, ...result.data }));
    }
  }, [token, t]);

  // Fetch pending pharmacy applications list from backend API
  const fetchPendingApplications = useCallback(async () => {
    try {
      setApplicationsLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/admin/pharmacies/pending`,
        { method: 'GET', headers: getHeaders() }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || tr('admin.applicationsError', 'Failed to load applications')
        );
      }
      const applications =
        result.data?.applications || result.data || result.applications || [];
      setPendingApplications(Array.isArray(applications) ? applications : []);
    } finally {
      setApplicationsLoading(false);
    }
  }, [token, t]);

  // Refresh both statistics and pending applications together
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

  // Redirect to login if no token, otherwise load dashboard data
  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    refreshDashboard();
  }, [token, navigate, refreshDashboard]);

  // Format numbers according to current language (Nepali or English)
  const formatNumber = (number) =>
    new Intl.NumberFormat(currentLanguage === 'ne' ? 'ne-NP' : 'en-US').format(
      number || 0
    );

  // Format date for tables and cards
  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString(
      currentLanguage === 'ne' ? 'ne-NP' : 'en-US',
      { year: 'numeric', month: 'short', day: 'numeric' }
    );
  };

  // Format time for last updated and notification timestamps
  const formatTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString(
      currentLanguage === 'ne' ? 'ne-NP' : 'en-US',
      { hour: '2-digit', minute: '2-digit' }
    );
  };

  // CARDS: Patient and pharmacy account summary cards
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

  // CARDS: Application status summary cards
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

  // Calculate percentage distribution for each application status
  const applicationStatus = useMemo(() => {
    const total = Number(statistics.totalApplications) || 0;
    const statuses = [
      { label: tr('admin.pending', 'Pending'), value: Number(statistics.pendingApplications) || 0, color: 'bg-amber-500' },
      { label: tr('admin.underReview', 'Under Review'), value: Number(statistics.underReviewApplications) || 0, color: 'bg-[#0B6E5B]' },
      { label: tr('admin.approved', 'Approved'), value: Number(statistics.approvedApplications) || 0, color: 'bg-emerald-500' },
      { label: tr('admin.rejected', 'Rejected'), value: Number(statistics.rejectedApplications) || 0, color: 'bg-rose-500' },
    ];
    return statuses.map((s) => ({
      ...s,
      percentage: total > 0 ? (s.value / total) * 100 : 0,
    }));
  }, [statistics, t]);

  // Filter applications by search term (name, email, phone, reg no, address)
  const filteredApplications = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    if (!search) return pendingApplications;
    return pendingApplications.filter((app) =>
      [
        app.pharmacyName,
        app.ownerName,
        app.email,
        app.phone,
        app.registrationNumber,
        app.address,
      ].some((v) => String(v || '').toLowerCase().includes(search))
    );
  }, [pendingApplications, searchTerm]);

  // SIDEBAR: Main navigation items shown in the sidebar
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

  // SIDEBAR: Management section items shown below main navigation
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

  // SIDEBAR: Reusable sidebar content used for both desktop and mobile
  const SidebarContent = () => (
    <div className="flex h-full w-full flex-col bg-white">
      {/* Sidebar brand header */}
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

      {/* Sidebar navigation links */}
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
                {active && <ChevronRight size={16} className="ml-auto shrink-0" />}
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

      {/* Sidebar footer: admin info and logout button */}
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

  // LOADING SCREEN: Shown while initial dashboard data loads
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

  // MAIN DASHBOARD LAYOUT
  return (
    <div className="min-h-screen bg-[#F4FAF8] text-gray-800">
      {/* Mobile sidebar overlay when menu is open */}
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

      {/* Desktop sidebar always visible on large screens */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[280px] border-r border-gray-100 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Main content area pushed right by sidebar width */}
      <main className="min-h-screen lg:ml-[280px]">
        {/* Top header with page title, notifications, language switch and refresh */}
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
            {/* System overview indicator */}
            <div className="hidden items-center gap-2 text-xs text-gray-500 md:flex">
              <Activity size={15} className="text-[#0B6E5B]" />
              <span>{tr('admin.systemOverview', 'System Overview')}</span>
            </div>

            {/* NOTIFICATION BELL: Dropdown showing unread and real-time notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setNotificationOpen((p) => !p)}
                className="relative rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50"
                aria-label={tr('admin.notifications', 'Notifications')}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
                  {/* Dropdown header with mark all read option */}
                  <div className="flex items-center justify-between border-b border-gray-100 bg-[#F4FAF8] px-4 py-3">
                    <h3 className="text-sm font-bold text-[#0F2E3D]">
                      {tr('admin.notifications', 'Notifications')}
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-[11px] font-semibold text-[#0B6E5B] hover:underline"
                      >
                        {tr('admin.markAllRead', 'Mark all as read')}
                      </button>
                    )}
                  </div>

                  {/* Notification list or empty message */}
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-gray-400">
                        {tr('admin.noNotifications', 'No notifications')}
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const iconMap = {
                          warning: <AlertTriangle size={16} className="text-amber-600" />,
                          danger: <XCircle size={16} className="text-rose-600" />,
                          info: <Bell size={16} className="text-[#0B6E5B]" />,
                        };
                        return (
                          <a
                            key={n.id}
                            href={n.action || '#'}
                            onClick={(e) => {
                              if (!n.action) {
                                e.preventDefault();
                              } else {
                                setActiveSection('applications');
                              }
                              markAsRead(n.id);
                              setNotificationOpen(false);
                            }}
                            className={`flex items-start gap-3 border-b border-gray-100 px-4 py-3 transition hover:bg-gray-50 ${
                              n.read ? 'opacity-60' : 'bg-white'
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">
                              {iconMap[n.type] || iconMap.info}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-[#0F2E3D]">{n.title}</p>
                              <p className="mt-0.5 text-[11px] leading-snug text-gray-500">
                                {n.message}
                              </p>
                              <p className="mt-1 text-[10px] text-gray-400">
                                {formatTime(n.time)}
                              </p>
                            </div>
                            {!n.read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0B6E5B]" />
                            )}
                          </a>
                        );
                      })
                    )}
                  </div>

                  {/* Footer link to jump to applications */}
                  {notifications.length > 0 && (
                    <a
                      href="#applications"
                      onClick={() => {
                        setNotificationOpen(false);
                        setActiveSection('applications');
                      }}
                      className="flex items-center justify-center gap-1 border-t border-gray-100 bg-[#F4FAF8] px-4 py-2.5 text-xs font-bold text-[#0B6E5B] hover:bg-teal-50"
                    >
                      {tr('admin.viewApplications', 'View Applications')}
                      <ArrowRight size={13} />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Language toggle buttons */}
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

            {/* Manual refresh button for dashboard data */}
            <button
              onClick={refreshDashboard}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">{tr('admin.refresh', 'Refresh')}</span>
            </button>

            {/* Logout button shown on mobile inside header */}
            <button
              onClick={handleLogout}
              className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 lg:hidden"
              aria-label={tr('admin.logout', 'Logout')}
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        {/* Page body with max width and spacing */}
        <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
          {/* Page intro section with title and last updated time */}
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

          {/* Error banner shown when API request fails */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertTriangle size={19} className="mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="font-bold">{tr('admin.updateFailed', 'Update failed')}</p>
                <p className="mt-1">{error}</p>
              </div>
              <button onClick={refreshDashboard} className="font-bold underline">
                {tr('admin.retry', 'Retry')}
              </button>
            </div>
          )}

          {/* ACCOUNT OVERVIEW: Six cards showing patient and pharmacy counts */}
          <section>
            <div className="mb-5">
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
                        <p className="text-sm font-semibold text-gray-500">{card.title}</p>
                        <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F2E3D]">
                          {formatNumber(card.value)}
                        </h3>
                        <p className="mt-2 text-xs text-gray-400">{card.description}</p>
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

          {/* APPLICATION OVERVIEW: Six compact cards for application statuses */}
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
                    <p className="mt-4 text-xs font-semibold text-gray-500">{card.title}</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0F2E3D]">
                      {formatNumber(card.value)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* STATUS DISTRIBUTION: Visual bar and pending action highlight card */}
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
                {/* Horizontal progress bar showing percentage of each status */}
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
                  {applicationStatus.map((s) => (
                    <div
                      key={s.label}
                      className={`${s.color} transition-all duration-500`}
                      style={{ width: `${s.percentage}%` }}
                      title={`${s.label}: ${s.value}`}
                    />
                  ))}
                </div>
                {/* Legend with counts for each status */}
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {applicationStatus.map((s) => (
                    <div key={s.label}>
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
                        <span className="text-xs font-medium text-gray-500">{s.label}</span>
                      </div>
                      <p className="ml-4 mt-2 text-lg font-bold text-[#0F2E3D]">
                        {formatNumber(s.value)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pending applications highlight card with review button */}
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

          {/* MANAGEMENT: Cards for management modules like users, pharmacies, reports */}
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
                    <h3 className="mt-5 font-bold text-[#0F2E3D]">{item.label}</h3>
                    <p className="mt-2 text-xs leading-5 text-gray-500">{item.description}</p>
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

          {/* APPLICATIONS TABLE: Pending pharmacy applications with search and refresh */}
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
                <RefreshCw size={15} className={applicationsLoading ? 'animate-spin' : ''} />
                {tr('admin.refresh', 'Refresh')}
              </button>
            </div>

            {/* Search bar for filtering applications by any field */}
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
              <Search size={18} className="shrink-0 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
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

            {/* Desktop applications table */}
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
                    {filteredApplications.map((app) => (
                      <tr key={app.id} className="transition hover:bg-gray-50/80">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B]">
                              <Building2 size={19} />
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-[200px] truncate text-sm font-bold text-[#0F2E3D]">
                                {app.pharmacyName || '—'}
                              </p>
                              <p className="mt-1 max-w-[200px] truncate text-xs text-gray-400">
                                {app.email || '—'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-700">{app.ownerName || '—'}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm text-gray-600">{app.phone || '—'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs font-semibold text-gray-600">
                            {app.registrationNumber || '—'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs text-gray-500">{formatDate(app.submittedAt)}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                            <Clock size={12} />
                            {t(`admin.statuses.${app.status}`, {
                              defaultValue: app.status || tr('admin.pending', 'Pending'),
                            })}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            to={`/admin/pharmacy-applications/${app.id}`}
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
              {/* Empty state when no applications match */}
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

            {/* Mobile card layout for applications */}
            <div className="space-y-3 md:hidden">
              {filteredApplications.map((app) => (
                <div key={app.id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0B6E5B]">
                        <Building2 size={19} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#0F2E3D]">
                          {app.pharmacyName || '—'}
                        </h3>
                        <p className="mt-1 truncate text-xs text-gray-500">{app.email || '—'}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                      {t(`admin.statuses.${app.status}`, {
                        defaultValue: app.status || tr('admin.pending', 'Pending'),
                      })}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Users size={14} className="text-gray-400" />
                      <span>{app.ownerName || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone size={14} className="text-gray-400" />
                      <span>{app.phone || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Hash size={14} className="text-gray-400" />
                      <span>{app.registrationNumber || '—'}</span>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-gray-600">
                      <MapPin size={14} className="mt-0.5 shrink-0 text-gray-400" />
                      <span>{app.address || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <CalendarDays size={14} className="text-gray-400" />
                      <span>{formatDate(app.submittedAt)}</span>
                    </div>
                  </div>
                  <Link
                    to={`/admin/pharmacy-applications/${app.id}`}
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

          {/* FOOTER: Copyright and admin portal label */}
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
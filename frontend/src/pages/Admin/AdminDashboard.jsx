
import { useState } from 'react';

const AdminDashboard = () => {
  const [language, setLanguage] = useState('en');

  const translations = {
    en: {
      dashboard: 'ADMIN DASHBOARD',
      welcome: 'Welcome, Admin!',
      description:
        'Welcome to MediFind Nepal Admin Panel. Manage and monitor the platform from here.',
      pharmacyApplications: 'Pharmacy Applications',
      pharmacyDescription:
        'Review and manage pharmacy registration applications.',
      userManagement: 'User Management',
      userDescription:
        'Manage patient and pharmacy accounts.',
      systemManagement: 'System Management',
      systemDescription:
        'Monitor and manage the MediFind Nepal platform.',
      adminPortal: 'Admin Portal',
      portalDescription:
        'Your administrator account is successfully logged in.',
      logout: 'Logout'
    },

    np: {
      dashboard: 'प्रशासक ड्यासबोर्ड',
      welcome: 'स्वागत छ, प्रशासक!',
      description:
        'MediFind Nepal प्रशासन प्यानलमा स्वागत छ। यहाँबाट प्लेटफर्म व्यवस्थापन र अनुगमन गर्नुहोस्।',
      pharmacyApplications: 'फार्मेसी आवेदनहरू',
      pharmacyDescription:
        'फार्मेसी दर्ता आवेदनहरू समीक्षा तथा व्यवस्थापन गर्नुहोस्।',
      userManagement: 'प्रयोगकर्ता व्यवस्थापन',
      userDescription:
        'बिरामी तथा फार्मेसी खाताहरू व्यवस्थापन गर्नुहोस्।',
      systemManagement: 'प्रणाली व्यवस्थापन',
      systemDescription:
        'MediFind Nepal प्लेटफर्मको अनुगमन तथा व्यवस्थापन गर्नुहोस्।',
      adminPortal: 'प्रशासक पोर्टल',
      portalDescription:
        'तपाईंको प्रशासक खाता सफलतापूर्वक लगइन भएको छ।',
      logout: 'लगआउट'
    }
  };

  const t = translations[language];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('rememberMe');

    window.location.href = '/login';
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
          <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1">

            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                language === 'en'
                  ? 'bg-[#0B6E5B] text-white'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              English
            </button>

            <button
              type="button"
              onClick={() => setLanguage('np')}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                language === 'np'
                  ? 'bg-[#0B6E5B] text-white'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              नेपाली
            </button>

          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            {t.logout}
          </button>

        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-10">

        {/* Welcome Section */}
        <div className="rounded-2xl bg-[#0B6E5B] p-8 text-white">

          <p className="mb-2 text-sm text-teal-100">
            {t.dashboard}
          </p>

          <h1 className="text-3xl font-bold">
            {t.welcome}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-teal-50">
            {t.description}
          </p>

        </div>

        {/* Overview Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">

          <div className="rounded-xl bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-gray-800">
              {t.pharmacyApplications}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {t.pharmacyDescription}
            </p>

          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-gray-800">
              {t.userManagement}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {t.userDescription}
            </p>

          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold text-gray-800">
              {t.systemManagement}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {t.systemDescription}
            </p>

          </div>

        </div>

        {/* Admin Portal */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="text-lg font-bold text-gray-800">
            {t.adminPortal}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {t.portalDescription}
          </p>

        </div>

      </main>

    </div>
  );
};

export default AdminDashboard;

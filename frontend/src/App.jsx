
import {
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';

import Home from './pages/Home/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';

import PatientDashboard from './pages/Patient/PatientDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import PharmacyDashboard from './pages/Pharmacy/PharmacyDashboard';

import PharmacyApplicationReview from './pages/Admin/PharmacyApplicationReview';

// Protect routes based on authentication and role
function ProtectedRoute({ allowedRoles, children }) {
  const location = useLocation();

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      {/* Patient Dashboard */}
      <Route
        path="/patient-dashboard"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Dashboard */}
      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Pharmacy Application Review */}
      <Route
        path="/admin/pharmacy-applications/:applicationId"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PharmacyApplicationReview />
          </ProtectedRoute>
        }
      />

      {/* Pharmacy Dashboard */}
      <Route
        path="/pharmacy-dashboard"
        element={
          <ProtectedRoute allowedRoles={['pharmacy', 'pharmacist']}>
            <PharmacyDashboard />
          </ProtectedRoute>
        }
      />

      {/* Page Not Found */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;

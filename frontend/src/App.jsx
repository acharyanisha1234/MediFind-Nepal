
import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

import PatientDashboard from './pages/Patient/PatientDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import PharmacyDashboard from './pages/Pharmacy/PharmacyDashboard';

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Patient Dashboard */}
      <Route
        path="/patient-dashboard"
        element={<PatientDashboard />}
      />

      {/* Admin Dashboard */}
      <Route
        path="/admin-dashboard"
        element={<AdminDashboard />}
      />

      {/* Pharmacy Dashboard */}
      <Route
        path="/pharmacy-dashboard"
        element={<PharmacyDashboard />}
      />
    </Routes>
  );
}

export default App;

import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute, { homeFor } from './components/ProtectedRoute';
import Layout from './components/Layout';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Drives from './pages/Drives';
import MyApplications from './pages/MyApplications';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import ManageDrives from './pages/officer/ManageDrives';
import Applicants from './pages/officer/Applicants';
import Users from './pages/admin/Users';

const STAFF = ['officer', 'admin'];

export default function App() {
  const { user, booting } = useAuth();
  if (booting) return <div className="empty">Loading PlaceMate…</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Register />} />

      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<ProtectedRoute roles={['student']}><Dashboard /></ProtectedRoute>} />
        <Route path="/drives" element={<ProtectedRoute roles={['student']}><Drives /></ProtectedRoute>} />
        <Route path="/applications" element={<ProtectedRoute roles={['student']}><MyApplications /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute roles={['student']}><Profile /></ProtectedRoute>} />

        <Route path="/officer" element={<ProtectedRoute roles={STAFF}><OfficerDashboard /></ProtectedRoute>} />
        <Route path="/officer/drives" element={<ProtectedRoute roles={STAFF}><ManageDrives /></ProtectedRoute>} />
        <Route path="/officer/drives/:id" element={<ProtectedRoute roles={STAFF}><Applicants /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />

        <Route path="/notifications" element={<Notifications />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? homeFor(user.role) : '/login'} replace />} />
    </Routes>
  );
}

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const homeFor = (role) => (role === 'student' ? '/dashboard' : '/officer');

export default function ProtectedRoute({ roles, children }) {
  const { user, booting } = useAuth();
  if (booting) return <div className="empty">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

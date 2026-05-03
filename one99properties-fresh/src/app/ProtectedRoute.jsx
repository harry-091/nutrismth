import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { INTERNAL_ROLES } from '../config/constants';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="screen-state">Loading account...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!INTERNAL_ROLES.includes(profile?.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}

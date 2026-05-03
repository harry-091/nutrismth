import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RoleRoute({ allow }) {
  const { profile, loading } = useAuth();

  if (loading) return <div className="screen-state">Loading access...</div>;
  if (!allow.includes(profile?.role)) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}

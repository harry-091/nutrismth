import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { dashboardLinks } from '../../config/navigation';
import { APP_NAME } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { signOutUser } from '../../services/authService';
import { roleLabel } from '../../utils/formatters';

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { profile } = useAuth();
  const access = useRoleAccess();

  const links = useMemo(
    () => dashboardLinks.filter((item) => item.roles.includes(profile?.role)),
    [profile?.role],
  );

  async function handleLogout() {
    await signOutUser();
    navigate('/login', { replace: true });
  }

  return (
    <div className="dashboard-shell">
      <aside className={`dashboard-sidebar ${collapsed ? 'is-collapsed' : ''}`}>
        <div className="sidebar-top">
          <div>
            <p className="eyebrow">Internal Workspace</p>
            {!collapsed ? <h2>{APP_NAME}</h2> : null}
          </div>
          <button type="button" className="icon-button" onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <div className="sidebar-profile">
          {!collapsed ? (
            <>
              <strong>{profile?.email}</strong>
              <span>{roleLabel(profile?.role)}</span>
            </>
          ) : null}
        </div>

        <nav className="sidebar-nav">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              >
                <Icon size={18} />
                {!collapsed ? <span>{item.label}</span> : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {!collapsed ? <span>{access.isAdmin ? 'Full access enabled' : 'Role-based access'}</span> : null}
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            <LogOut size={16} />
            {!collapsed ? 'Sign out' : null}
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <Outlet />
      </div>
    </div>
  );
}

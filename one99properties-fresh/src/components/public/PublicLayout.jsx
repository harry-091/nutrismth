import { Building2, LogIn, Menu, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { APP_NAME, BUSINESS_CONTACT, INTERNAL_ROLES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';

const publicLinks = [
  { to: '/properties', label: 'Properties' },
  { to: '/book-appointment', label: 'Book Appointment' },
  { to: '/list-property', label: 'List Property' },
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { user, profile } = useAuth();
  const dashboardHref = user && INTERNAL_ROLES.includes(profile?.role) ? '/dashboard' : '/login';

  return (
    <div className="public-shell">
      <header className="public-header">
        <div className="container main-nav">
          <Link to="/" className="brandmark">
            <span className="brandmark-icon">
              <Building2 size={18} />
            </span>
            <span>
              <strong>{APP_NAME}</strong>
              <small>Sales, rentals, and lead operations</small>
            </span>
          </Link>

          <nav className="nav-desktop">
            {publicLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
                {link.label}
              </NavLink>
            ))}
            <a href={`tel:${BUSINESS_CONTACT.phoneHref}`} className="nav-link nav-utility">
              <Phone size={16} />
              {BUSINESS_CONTACT.phoneDisplay}
            </a>
            <Link to={dashboardHref} className="btn btn-primary">
              <LogIn size={16} />
              {user && INTERNAL_ROLES.includes(profile?.role) ? 'Dashboard' : 'Login / Dashboard'}
            </Link>
          </nav>

          <button type="button" className="btn btn-secondary nav-toggle" onClick={() => setOpen((value) => !value)}>
            <Menu size={18} />
          </button>
        </div>

        {open ? (
          <div className="mobile-nav">
            <div className="container mobile-nav-inner">
              {publicLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
              <Link to={dashboardHref} className="btn btn-primary" onClick={() => setOpen(false)}>
                {user && INTERNAL_ROLES.includes(profile?.role) ? 'Dashboard' : 'Login / Dashboard'}
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="container footer-grid">
          <div>
            <h3>{APP_NAME}</h3>
            <p>Property submissions, appointments, and internal lead operations from one controlled system.</p>
          </div>
          <div>
            <h4>Contact</h4>
            <p>{BUSINESS_CONTACT.email}</p>
            <p>{BUSINESS_CONTACT.phoneDisplay}</p>
            <div className="footer-office-list">
              {BUSINESS_CONTACT.offices.map((office) => (
                <div key={office.label} className="footer-office">
                  <strong>{office.label}</strong>
                  <p>{office.address}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4>Navigate</h4>
            <Link to="/">Home</Link>
            <Link to="/properties">Properties</Link>
            <Link to="/list-property">List Your Property</Link>
            <Link to="/book-appointment">Book Appointment</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

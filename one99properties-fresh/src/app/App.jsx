import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../components/public/PublicLayout';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import { USER_ROLES } from '../config/constants';

const LandingPage = lazy(() => import('../pages/public/LandingPage.jsx'));
const LoginPage = lazy(() => import('../pages/public/LoginPage.jsx'));
const PropertiesPage = lazy(() => import('../pages/public/PropertiesPage.jsx'));
const PropertyDetailPage = lazy(() => import('../pages/public/PropertyDetailPage.jsx'));
const ListPropertyPage = lazy(() => import('../pages/public/ListPropertyPage.jsx'));
const BookAppointmentPage = lazy(() => import('../pages/public/BookAppointmentPage.jsx'));
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage.jsx'));
const LeadsPage = lazy(() => import('../pages/dashboard/LeadsPage.jsx'));
const LeadDetailPage = lazy(() => import('../pages/dashboard/LeadDetailPage.jsx'));
const AppointmentsPage = lazy(() => import('../pages/dashboard/AppointmentsPage.jsx'));
const ReportsPage = lazy(() => import('../pages/dashboard/ReportsPage.jsx'));
const UsersPage = lazy(() => import('../pages/dashboard/UsersPage.jsx'));
const AccessMatrixPage = lazy(() => import('../pages/dashboard/AccessMatrixPage.jsx'));

function RouteLoader() {
  return <div className="screen-state">Loading page...</div>;
}

export default function App() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/properties" element={<PropertiesPage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />
          <Route path="/list-property" element={<ListPropertyPage />} />
          <Route path="/book-appointment" element={<BookAppointmentPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/dashboard/leads" element={<LeadsPage />} />
            <Route path="/dashboard/leads/:id" element={<LeadDetailPage />} />
            <Route
              path="/appointments"
              element={<RoleRoute allow={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.ADMIN, USER_ROLES.RENTAL_TEAM]} />}
            >
              <Route index element={<AppointmentsPage />} />
            </Route>
            <Route path="/dashboard/access" element={<RoleRoute allow={[USER_ROLES.ADMIN, USER_ROLES.MANAGER]} />}>
              <Route index element={<AccessMatrixPage />} />
            </Route>
            <Route path="/dashboard/reports" element={<RoleRoute allow={[USER_ROLES.MANAGER, USER_ROLES.ADMIN]} />}>
              <Route index element={<ReportsPage />} />
            </Route>
            <Route path="/dashboard/users" element={<RoleRoute allow={[USER_ROLES.ADMIN]} />}>
              <Route index element={<UsersPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

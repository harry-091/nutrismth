import {
  BarChart3,
  CalendarRange,
  ClipboardList,
  LayoutDashboard,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { USER_ROLES } from './constants';

export const dashboardLinks = [
  {
    label: 'Overview',
    to: '/dashboard',
    icon: LayoutDashboard,
    roles: Object.values(USER_ROLES),
  },
  {
    label: 'Lead Desk',
    to: '/dashboard/leads',
    icon: ClipboardList,
    roles: [
      USER_ROLES.CHANNEL_PARTNER,
      USER_ROLES.STAFF,
      USER_ROLES.MANAGER,
      USER_ROLES.ADMIN,
      USER_ROLES.RENTAL_TEAM,
    ],
  },
  {
    label: 'Appointments',
    to: '/appointments',
    icon: CalendarRange,
    roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.ADMIN, USER_ROLES.RENTAL_TEAM],
  },
  {
    label: 'Reports',
    to: '/dashboard/reports',
    icon: BarChart3,
    roles: [USER_ROLES.MANAGER, USER_ROLES.ADMIN],
  },
  {
    label: 'Users',
    to: '/dashboard/users',
    icon: UserCog,
    roles: [USER_ROLES.ADMIN],
  },
  {
    label: 'Access',
    to: '/dashboard/access',
    icon: ShieldCheck,
    roles: [USER_ROLES.ADMIN, USER_ROLES.MANAGER],
  },
];

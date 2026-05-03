import { INTERNAL_ROLES } from '../config/constants';
import { useAuth } from '../context/AuthContext';

export function useRoleAccess() {
  const { profile } = useAuth();

  return {
    role: profile?.role || null,
    isInternal: INTERNAL_ROLES.includes(profile?.role),
    isAdmin: profile?.role === 'admin',
    isManager: profile?.role === 'manager',
    isStaff: profile?.role === 'staff',
    isRentalTeam: profile?.role === 'rental_team',
    isChannelPartner: profile?.role === 'channel_partner',
  };
}

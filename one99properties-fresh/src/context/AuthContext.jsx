import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentProfile } from '../services/authService';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const {
        data: { session: initialSession },
      } = await supabase.auth.getSession();

      if (!active) return;
      setSession(initialSession);

      if (initialSession?.user) {
        const nextProfile = await getCurrentProfile(initialSession.user.id);
        if (active) setProfile(nextProfile);
      }

      if (active) setLoading(false);
    }

    bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);

      if (nextSession?.user) {
        const nextProfile = await getCurrentProfile(nextSession.user.id);
        setProfile(nextProfile);
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      profile,
      loading,
      refreshProfile: async (userId) => {
        const targetUserId = userId || session?.user?.id;
        if (!targetUserId) return null;
        const nextProfile = await getCurrentProfile(targetUserId);
        setProfile(nextProfile);
        return nextProfile;
      },
    }),
    [loading, profile, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}

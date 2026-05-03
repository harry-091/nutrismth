import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FormField from '../../components/forms/FormField';
import { INTERNAL_ROLES, USER_ROLES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { signInWithPassword, signUpWithPassword } from '../../services/authService';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({
    email: '',
    password: '',
    role: USER_ROLES.CUSTOMER,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const { notify } = useToast();
  const redirectTo = location.state?.from || '/dashboard';

  function updateValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (mode === 'login') {
        const authData = await signInWithPassword(values);
        const nextProfile = await refreshProfile(authData.user?.id || authData.session?.user?.id);
        notify({ title: 'Signed in', message: 'Access granted to your workspace.' });
        navigate(INTERNAL_ROLES.includes(nextProfile?.role) ? redirectTo : '/', { replace: true });
      } else {
        await signUpWithPassword(values);
        notify({
          title: 'Account created',
          message: 'Your account is ready. If email confirmation is enabled, verify before logging in.',
        });
        setMode('login');
      }
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="container auth-grid">
        <div className="auth-copy">
          <p className="eyebrow">Internal Access</p>
          <h1>Login for the dashboard. Public users can still submit appointments and property listings.</h1>
          <p>
            Internal roles are controlled in Supabase. Use `customer` only for public-user accounts that need personal
            record linkage.
          </p>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-tabs">
            <button type="button" className={mode === 'login' ? 'is-active' : ''} onClick={() => setMode('login')}>
              Login
            </button>
            <button type="button" className={mode === 'signup' ? 'is-active' : ''} onClick={() => setMode('signup')}>
              Create Account
            </button>
          </div>

          <FormField label="Email">
            <input className="input" type="email" value={values.email} onChange={(event) => updateValue('email', event.target.value)} />
          </FormField>
          <FormField label="Password">
            <input
              className="input"
              type="password"
              value={values.password}
              onChange={(event) => updateValue('password', event.target.value)}
            />
          </FormField>

          {mode === 'signup' ? (
            <FormField label="Role" hint="Use customer for public users. Internal roles should be approved by admin.">
              <select className="input" value={values.role} onChange={(event) => updateValue('role', event.target.value)}>
                {Object.values(USER_ROLES).map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </FormField>
          ) : null}

          {error ? <p className="field-error">{error}</p> : null}

          <button className="btn btn-primary full-width" disabled={submitting} type="submit">
            {submitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>
      </div>
    </section>
  );
}

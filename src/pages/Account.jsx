import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Info, LogOut } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { DEMO_ACCOUNT, useAuth } from '../context/AuthContext.jsx';
import { cx } from '../utils/format.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USN_PATTERN = /^[A-Za-z0-9]{8,14}$/;
const EMPTY = { name: '', usn: '', email: '', password: '' };
const FIELD_ORDER = ['name', 'usn', 'email', 'password'];

function validate(mode, values) {
  const errors = {};
  if (mode === 'signup') {
    if (values.name.trim().length < 2) errors.name = 'Enter your full name.';
    if (!USN_PATTERN.test(values.usn.trim())) errors.usn = 'Enter your USN: 8 to 14 letters and digits, such as 1VM21CS001.';
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address, such as name@college.edu.';
  if (mode === 'signup') {
    if (values.password.length < 8) errors.password = 'Use at least 8 characters.';
  } else if (values.password.length === 0) {
    errors.password = 'Enter your password.';
  }
  return errors;
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className={cx('field', error && 'has-error')}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="field__hint" id={`${id}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function AuthForm({ mode, setMode, values, setValues }) {
  const { signIn, signUp } = useAuth();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const timer = useRef(null);
  const signup = mode === 'signup';

  useEffect(() => () => clearTimeout(timer.current), []);

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const switchMode = (next) => {
    if (busy || next === mode) return;
    setMode(next);
    setErrors({});
    setShowPassword(false);
    setValues((current) => ({ ...current, password: '' }));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (busy) return;
    const found = validate(mode, values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = FIELD_ORDER.find((field) => found[field]);
      document.getElementById(`auth-${first}`)?.focus();
      return;
    }
    setErrors({});
    setBusy(true);
    // Short delay so the loading state is visible; there is no server to wait for.
    timer.current = setTimeout(() => {
      const result = signup ? signUp(values) : signIn(values);
      setBusy(false);
      if (!result.ok) {
        setErrors({ [result.field]: result.error });
        document.getElementById(`auth-${result.field}`)?.focus();
      } else {
        setValues(EMPTY);
      }
    }, 650);
  };

  const describedBy = (field) => (errors[field] ? `auth-${field}-error` : undefined);

  return (
    <section className="card auth-card" aria-labelledby="auth-title">
      <div className="segmented segmented--wide" role="group" aria-label="Choose sign in or sign up">
        <button type="button" className={cx('segmented__item', !signup && 'is-active')} aria-pressed={!signup} onClick={() => switchMode('signin')}>
          Sign in
        </button>
        <button type="button" className={cx('segmented__item', signup && 'is-active')} aria-pressed={signup} onClick={() => switchMode('signup')}>
          Sign up
        </button>
      </div>

      <h2 id="auth-title" className="auth-card__title">
        {signup ? 'Create your account' : 'Welcome back'}
      </h2>
      <p className="auth-card__lead">
        {signup ? 'Accounts are simulated and kept in memory only.' : 'Sign in with the email and password you registered.'}
      </p>

      <form onSubmit={onSubmit} noValidate>
        {signup && (
          <>
            <Field id="auth-name" label="Full name" error={errors.name}>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={update('name')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={describedBy('name')}
                placeholder="Asha Rao"
              />
            </Field>
            <Field id="auth-usn" label="USN (University Seat Number)" error={errors.usn} hint="Letters and digits only, for example 1VM21CS001.">
              <input
                id="auth-usn"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                value={values.usn}
                onChange={update('usn')}
                aria-invalid={Boolean(errors.usn)}
                aria-describedby={errors.usn ? 'auth-usn-error' : 'auth-usn-hint'}
                placeholder="1VM21CS001"
              />
            </Field>
          </>
        )}

        <Field id="auth-email" label="Email" error={errors.email}>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={update('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email')}
            placeholder="name@college.edu"
          />
        </Field>

        <Field id="auth-password" label="Password" error={errors.password} hint={signup ? 'At least 8 characters.' : undefined}>
          <div className="password-input">
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={signup ? 'new-password' : 'current-password'}
              value={values.password}
              onChange={update('password')}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'auth-password-error' : signup ? 'auth-password-hint' : undefined}
            />
            <button
              type="button"
              className="icon-btn icon-btn--sm"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
            </button>
          </div>
        </Field>

        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
          {busy && <Spinner size={18} />}
          {busy ? (signup ? 'Creating account…' : 'Signing in…') : signup ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="auth-card__switch">
        {signup ? 'Already registered?' : 'New to VeriModal?'}{' '}
        <button type="button" className="text-link" onClick={() => switchMode(signup ? 'signin' : 'signup')}>
          {signup ? 'Sign in instead' : 'Create an account'}
        </button>
      </p>
    </section>
  );
}

function SignedIn() {
  const { user, signOut } = useAuth();
  const rows = [
    ['Full name', user.name],
    ['USN', user.usn],
    ['Email', user.email],
    ['Signed in at', user.signedInAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })],
  ];

  return (
    <section className="card profile-card" aria-labelledby="profile-title">
      <div className="profile-card__head">
        <Avatar initials={user.initials} size="lg" label={`Signed in as ${user.name}`} />
        <div>
          <h2 id="profile-title">{user.name}</h2>
          <p>{user.email}</p>
        </div>
      </div>
      <dl className="meta-grid meta-grid--stack">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="profile-card__actions">
        <Link to="/analysis" className="btn btn--primary">
          Go to video analysis
        </Link>
        <button type="button" className="btn btn--secondary" onClick={signOut}>
          <LogOut size={16} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </section>
  );
}

export default function Account() {
  const { user } = useAuth();
  const [mode, setMode] = useState('signin');
  const [values, setValues] = useState(EMPTY);

  // After signing out, go back to the Sign in tab with an empty form.
  useEffect(() => {
    if (!user) {
      setMode('signin');
      setValues(EMPTY);
    }
  }, [user]);

  const useDemo = () => {
    setMode('signin');
    setValues({ ...EMPTY, email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
  };

  return (
    <>
      <PageHeader title="Account">
        {user ? 'You are signed in. This session lasts until you sign out or reload the page.' : 'Sign in or create a simulated account to try the full flow.'}
      </PageHeader>

      <div className="account-grid">
        {user ? <SignedIn /> : <AuthForm mode={mode} setMode={setMode} values={values} setValues={setValues} />}

        <aside className="card note-card" aria-labelledby="note-title">
          <h2 id="note-title" className="card__title-lg">
            <Info size={17} aria-hidden="true" />
            How accounts work here
          </h2>
          <p>
            Authentication is simulated with React state. Nothing is sent to a server or stored on disk, and reloading the page signs you out
            and forgets any account you created.
          </p>
          {!user && (
            <div className="demo-account">
              <p className="demo-account__title">Demo account</p>
              <dl>
                <div>
                  <dt>Email</dt>
                  <dd>{DEMO_ACCOUNT.email}</dd>
                </div>
                <div>
                  <dt>Password</dt>
                  <dd>{DEMO_ACCOUNT.password}</dd>
                </div>
              </dl>
              <button type="button" className="btn btn--secondary btn--sm" onClick={useDemo}>
                Fill in demo credentials
              </button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

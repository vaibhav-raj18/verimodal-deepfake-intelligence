import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useToast } from './ToastContext.jsx';
import { initialsOf } from '../utils/format.js';

/**
 * Simulated authentication. Accounts live in React state only: there is no
 * server, no database and no real password handling, and a page refresh clears
 * everything. One demo account is pre-registered so Sign in can be tried at once.
 */
export const DEMO_ACCOUNT = {
  name: 'Demo Researcher',
  usn: '1VM21CS001',
  email: 'demo@verimodal.dev',
  password: 'verimodal123',
};

const AuthContext = createContext(null);

const toSession = ({ name, usn, email }) => ({ name, usn, email, initials: initialsOf(name), signedInAt: new Date() });

export function AuthProvider({ children }) {
  const { notify } = useToast();
  const [accounts, setAccounts] = useState([DEMO_ACCOUNT]);
  const [user, setUser] = useState(null);

  const signUp = useCallback(
    ({ name, usn, email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (accounts.some((a) => a.email === normalizedEmail)) {
        return { ok: false, field: 'email', error: 'An account with this email already exists. Try signing in instead.' };
      }
      const account = { name: name.trim(), usn: usn.trim().toUpperCase(), email: normalizedEmail, password };
      setAccounts((list) => [...list, account]);
      setUser(toSession(account));
      notify({ tone: 'success', title: 'Account created', message: `Welcome, ${account.name.split(' ')[0]}. You are signed in.` });
      return { ok: true };
    },
    [accounts, notify],
  );

  const signIn = useCallback(
    ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const account = accounts.find((a) => a.email === normalizedEmail);
      if (!account) {
        return { ok: false, field: 'email', error: 'No account uses this email. Create one first, or use the demo account.' };
      }
      if (account.password !== password) {
        return { ok: false, field: 'password', error: 'That password does not match this account.' };
      }
      setUser(toSession(account));
      notify({ tone: 'success', title: 'Signed in', message: `Signed in as ${account.email}.` });
      return { ok: true };
    },
    [accounts, notify],
  );

  const signOut = useCallback(() => {
    setUser(null);
    notify({ tone: 'info', title: 'Signed out', message: 'Your session has ended.' });
  }, [notify]);

  const value = useMemo(() => ({ user, signIn, signUp, signOut }), [user, signIn, signUp, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

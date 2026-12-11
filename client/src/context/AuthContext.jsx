import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { TOKEN_KEY } from '../api/http';

const AuthContext = createContext(null);

/**
 * Keeps the logged-in account ({ token, role: 'org' | 'admin', user }) in state and localStorage.
 * The server still checks the token on every request; this is only for the UI.
 */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null'));

  const login = useCallback((token, role, user) => {
    const value = { token, role, user };
    localStorage.setItem(TOKEN_KEY, JSON.stringify(value));
    setAuth(value);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setAuth(null);
  }, []);

  const value = useMemo(() => ({ auth, user: auth?.user, role: auth?.role, login, logout }), [auth, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

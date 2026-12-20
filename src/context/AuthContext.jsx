import { createContext, useState } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('bayhash-token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('bayhash-user') || 'null'));

  const login = (data) => {
    localStorage.setItem('bayhash-token', data.token);
    localStorage.setItem('bayhash-user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('bayhash-token');
    localStorage.removeItem('bayhash-user');
    setToken(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ token, user, login, logout }}>{children}</AuthContext.Provider>;
}

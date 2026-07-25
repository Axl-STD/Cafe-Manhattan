import { createContext, useContext, useState, ReactNode } from 'react';

interface Usuario { id: number; nombre: string; email: string; rol: 'cliente' | 'admin'; }
interface AuthState {
  usuario: Usuario | null;
  token: string | null;
  login: (token: string, usuario: Usuario) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [usuario, setUsuario] = useState<Usuario | null>(
    JSON.parse(localStorage.getItem('usuario') || 'null')
  );

  function login(t: string, u: Usuario) {
    localStorage.setItem('token', t);
    localStorage.setItem('usuario', JSON.stringify(u));
    setToken(t);
    setUsuario(u);
  }
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}

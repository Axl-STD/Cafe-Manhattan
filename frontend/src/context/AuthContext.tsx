import { createContext, useContext, useState, ReactNode } from "react";

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: "cliente" | "admin";

  // Datos que iremos usando más adelante
  telefono?: string;
  direccion?: string;
  puntos?: number;
  nivel?: string;
  fecha_registro?: string;
}

interface AuthState {
  usuario: Usuario | null;
  token: string | null;

  login: (token: string, usuario: Usuario) => void;

  logout: () => void;

  actualizarUsuario: (datos: Partial<Usuario>) => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const data = localStorage.getItem("usuario");
    return data ? JSON.parse(data) : null;
  });

  function login(token: string, usuario: Usuario) {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuario));

    setToken(token);
    setUsuario(usuario);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    setToken(null);
    setUsuario(null);
  }

  function actualizarUsuario(datos: Partial<Usuario>) {
    if (!usuario) return;

    const actualizado = {
      ...usuario,
      ...datos,
    };

    setUsuario(actualizado);

    localStorage.setItem(
      "usuario",
      JSON.stringify(actualizado)
    );
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        login,
        logout,
        actualizarUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      "useAuth debe usarse dentro de AuthProvider"
    );
  }

  return contexto;
}
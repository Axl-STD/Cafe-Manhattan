import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

/* =========================================================
   TIPOS
========================================================= */

export type RolUsuario =
  | "cliente"
  | "pedidos"
  | "supervisor"
  | "administrador";

export type TipoUsuario = "cliente" | "admin";

export interface Usuario {
  id: number;
  nombre: string;
  email: string;

  rol: RolUsuario;

  telefono?: string;
  direccion?: string;

  puntos?: number;
  nivel?: string;
  fecha_registro?: string;

  direcciones?: any[];

  activo?: boolean;

  /*
   * El backend devuelve los permisos correspondientes
   * al rol del usuario.
   */
  permisos?: string[];

  /*
   * El backend devuelve:
   * cliente -> "cliente"
   * cualquier rol administrativo -> "admin"
   */
  tipo?: TipoUsuario;
}

interface AuthState {
  usuario: Usuario | null;
  token: string | null;

  login: (
    token: string,
    usuario: Usuario
  ) => void;

  logout: () => void;

  actualizarUsuario: (
    datos: Partial<Usuario>
  ) => void;

  tienePermiso: (
    permiso: string
  ) => boolean;

  esAdministrativo: boolean;
}

/* =========================================================
   CONTEXTO
========================================================= */

const AuthContext = createContext<
  AuthState | undefined
>(undefined);

/* =========================================================
   PROVIDER
========================================================= */

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [token, setToken] = useState<
    string | null
  >(() => {
    return localStorage.getItem("token");
  });

  const [usuario, setUsuario] =
    useState<Usuario | null>(() => {
      const data =
        localStorage.getItem("usuario");

      if (!data) {
        return null;
      }

      try {
        return JSON.parse(data) as Usuario;
      } catch {
        localStorage.removeItem("usuario");
        return null;
      }
    });

  /* =======================================================
     LOGIN

     No realiza ninguna petición.
     Solamente almacena la información que otra pantalla
     obtuvo del backend.
  ======================================================= */

  function login(
    nuevoToken: string,
    nuevoUsuario: Usuario
  ) {
    localStorage.setItem(
      "token",
      nuevoToken
    );

    localStorage.setItem(
      "usuario",
      JSON.stringify(nuevoUsuario)
    );

    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  }

  /* =======================================================
     LOGOUT
  ======================================================= */

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("manhattan_cart_items");
    localStorage.removeItem("manhattan_carrito_items");
    localStorage.removeItem("promocionAplicada");
    localStorage.removeItem("manhattan_pending_reward");

    setToken(null);
    setUsuario(null);
    window.dispatchEvent(new Event("manhattan_clear_cart"));
  }

  /* =======================================================
     ACTUALIZAR USUARIO
  ======================================================= */

  function actualizarUsuario(
    datos: Partial<Usuario>
  ) {
    if (!usuario) {
      return;
    }

    const actualizado: Usuario = {
      ...usuario,
      ...datos,
    };

    setUsuario(actualizado);

    localStorage.setItem(
      "usuario",
      JSON.stringify(actualizado)
    );
  }

  /* =======================================================
     PERMISOS
  ======================================================= */

const PERMISOS_POR_ROL: Record<string, string[]> = {
  cliente: [],
  pedidos: ['ver_pedidos', 'cambiar_estado_pedido'],
  repartidor: ['ver_pedidos', 'cambiar_estado_pedido'],
  supervisor: ['ver_dashboard', 'ver_pedidos', 'cambiar_estado_pedido', 'ver_usuarios', 'ver_productos', 'ver_recompensas', 'ver_promociones'],
  administrador: ['ver_dashboard', 'ver_pedidos', 'cambiar_estado_pedido', 'ver_usuarios', 'gestionar_usuarios',
                   'ver_productos', 'gestionar_productos', 'ver_recompensas', 'gestionar_recompensas',
                   'ver_promociones', 'gestionar_promociones', 'ver_bitacora', 'gestionar_admins'],
  admin: ['ver_dashboard', 'ver_pedidos', 'cambiar_estado_pedido', 'ver_usuarios', 'gestionar_usuarios',
          'ver_productos', 'gestionar_productos', 'ver_recompensas', 'gestionar_recompensas',
          'ver_promociones', 'gestionar_promociones', 'ver_bitacora', 'gestionar_admins'],
};

  function tienePermiso(
    permiso: string
  ): boolean {
    if (!usuario) {
      return false;
    }

    const rolLower = (usuario.rol || '').toLowerCase();
    if (rolLower === 'administrador' || rolLower === 'admin') {
      return true;
    }

    const listaPermisos = usuario.permisos && usuario.permisos.length > 0
      ? usuario.permisos
      : PERMISOS_POR_ROL[rolLower] || [];

    return listaPermisos.includes(permiso);
  }

  /*
   * No dependemos solamente de usuario.tipo porque
   * también queremos soportar sesiones almacenadas
   * donde ese campo pudiera no existir.
   */
  const esAdministrativo =
    usuario !== null &&
    (
      usuario.tipo === "admin" ||
      ['pedidos', 'repartidor', 'supervisor', 'administrador', 'admin'].includes((usuario.rol || '').toLowerCase())
    );

  /* =======================================================
     PROVIDER
  ======================================================= */

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,

        login,
        logout,
        actualizarUsuario,

        tienePermiso,
        esAdministrativo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* =========================================================
   HOOK
========================================================= */

export function useAuth() {
  const contexto =
    useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      "useAuth debe usarse dentro de AuthProvider"
    );
  }

  return contexto;
}
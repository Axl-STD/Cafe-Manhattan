import {
  Navigate,
  Outlet,
} from 'react-router-dom';

import {
  useAuth,
} from '../context/AuthContext';

/* =========================================================
   RUTA CLIENTE
========================================================= */

export function ClienteRoute() {
  const {
    usuario,
    token,
  } = useAuth();

  if (!usuario || !token) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  /*
   * Las rutas del cliente deben pertenecer
   * únicamente a usuarios cliente.
   */
  if (usuario.rol !== 'cliente') {
    return (
      <Navigate
        to="/admin/dashboard"
        replace
      />
    );
  }

  return <Outlet />;
}

/* =========================================================
   RUTA ADMINISTRATIVA
========================================================= */

export function AdminRoute() {
  const { usuario, token } = useAuth();
  const esAdmin = usuario?.rol && ['administrador', 'admin', 'supervisor', 'pedidos'].includes(usuario.rol.toLowerCase());

  if (!usuario || !token || !esAdmin) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

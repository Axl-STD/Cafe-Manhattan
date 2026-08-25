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
  const {
    usuario,
    token,
    esAdministrativo,
  } = useAuth();

  /*
   * Sin sesión -> login administrativo.
   */
  if (!usuario || !token) {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  /*
   * Solo pueden entrar al panel:
   *
   * - pedidos
   * - supervisor
   * - administrador
   *
   * esAdministrativo ya realiza esta comprobación
   * desde AuthContext.
   */
  if (!esAdministrativo) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return <Outlet />;
}
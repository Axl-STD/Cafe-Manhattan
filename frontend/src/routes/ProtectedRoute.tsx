import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ClienteRoute() {
  const { usuario } = useAuth();
  return usuario ? <Outlet /> : <Navigate to="/login" replace />;
}

export function AdminRoute() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol && ['administrador', 'admin', 'supervisor', 'pedidos'].includes(usuario.rol.toLowerCase());
  return esAdmin ? <Outlet /> : <Navigate to="/login" replace />;
}

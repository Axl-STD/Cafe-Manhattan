import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ClienteRoute() {
  const { usuario } = useAuth();
  return usuario ? <Outlet /> : <Navigate to="/login" replace />;
}

export function AdminRoute() {
  const { usuario } = useAuth();
  return usuario?.rol === 'admin' ? <Outlet /> : <Navigate to="/admin/login" replace />;
}

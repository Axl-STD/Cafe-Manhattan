import { Outlet, Link } from 'react-router-dom';
import AuthLayout from "../layouts/AuthLayout2";
export default function AdminLayout2() {
  return (
    <>
      <header>
        <nav>
          <Link to="/admin/productos">Productos</Link>
          <Link to="/admin/promociones-recompensas">Promociones/Recompensas</Link>
          <Link to="/admin/pedidos">Pedidos</Link>
          <Link to="/admin/usuarios">Usuarios</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>Cafetería C2026</footer>
    </>
  );
}

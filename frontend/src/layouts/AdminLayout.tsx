import { Outlet, Link } from 'react-router-dom';

export default function AdminLayout() {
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

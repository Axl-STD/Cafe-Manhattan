import { Outlet, Link } from 'react-router-dom';

// Esqueleto semántico según el diagrama de arquitectura del cliente.
// Sin estilos
export default function ClientLayout() {
  return (
    <>
      <header>
        <nav>
          <Link to="/menu">Menú</Link>
          <Link to="/recompensas">Recompensas</Link>
          <Link to="/historia">Historia</Link>
          <Link to="/sobre-el-cafe">Sobre nuestro café</Link>
          <Link to="/login">Iniciar sesión</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <nav>
          <span>Enlaces</span>
          <span>Formas de pago</span>
          <span>Contáctenos</span>
          <span>Ubicación</span>
        </nav>
      </footer>
    </>
  );
}

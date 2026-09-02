import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import ClientLayout from './layouts/ClientLayout';
import AdminLayout from './layouts/AdminLayout';

import {
  ClienteRoute,
  AdminRoute,
} from './routes/ProtectedRoute';

/* =========================================================
   CLIENTE
========================================================= */

import Home from './pages/client/Home';
import Menu from './pages/client/Menu';
import ProductoDetalle from './pages/client/ProductoDetalle';
import Carrito from './pages/client/Carrito';
import Checkout from './pages/client/Checkout';
import Recompensas from './pages/client/Recompensas';
import Historia from './pages/client/Historia';
import SobreElCafe from './pages/client/SobreElCafe';
import Login from './pages/client/Login';
import Registro from './pages/client/Registro';
import Perfil from './pages/client/Perfil';
import MisPedidos from './pages/client/MisPedidos';

/* =========================================================
   ADMIN
========================================================= */

import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProductos from './pages/admin/Productos';
import AdminCategorias from './pages/admin/Categorias';
import AdminPedidos from './pages/admin/Pedidos';
import AdminPedidoDetalle from './pages/admin/PedidoDetalle';
import AdminPromocionesRecompensas from './pages/admin/PromocionesRecompensas';
import AdminUsuarios from './pages/admin/Usuarios';
import AdminUsuarioDetalle from './pages/admin/UsuarioDetalle';
import AdminAdministradores from './pages/admin/Administradores';
import AdminBitacora from './pages/admin/Bitacora';

/* =========================================================
   APP
========================================================= */

export default function App() {
  return (
    <Routes>
      {/* ===================================================
          PORTAL CLIENTE
      =================================================== */}

      <Route element={<ClientLayout />}>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/menu"
          element={<Menu />}
        />

        <Route
          path="/menu/:id"
          element={<ProductoDetalle />}
        />

        <Route
          path="/recompensas"
          element={<Recompensas />}
        />

        <Route
          path="/historia"
          element={<Historia />}
        />

        <Route
          path="/sobre-el-cafe"
          element={<SobreElCafe />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/registro"
          element={<Registro />}
        />

        <Route
          path="/carrito"
          element={<Carrito />}
        />

        {/* Rutas que requieren cliente autenticado */}

        <Route element={<ClienteRoute />}>
          <Route
            path="/checkout"
            element={<Checkout />}
          />

          <Route
            path="/perfil"
            element={<Perfil />}
          />

          <Route
            path="/mis-pedidos"
            element={<MisPedidos />}
          />
        </Route>
      </Route>

      {/* ===================================================
          PANEL ADMINISTRATIVO
      =================================================== */}

      <Route
        path="/admin/login"
        element={<Navigate to="/login" replace />}
      />

      {/*
        AdminRoute permite los roles administrativos:
        - pedidos
        - supervisor
        - administrador

        La visibilidad de cada módulo se controla además
        mediante los permisos del usuario.
      */}

      <Route element={<AdminRoute />}>
        <Route
          path="/admin"
          element={<AdminLayout />}
        >
          <Route
            index
            element={
              <Navigate
                to="dashboard"
                replace
              />
            }
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="pedidos"
            element={<AdminPedidos />}
          />

          <Route
            path="pedidos/:id"
            element={<AdminPedidoDetalle />}
          />

          <Route
            path="productos"
            element={<AdminProductos />}
          />

          <Route
            path="categorias"
            element={<AdminCategorias />}
          />

          <Route
            path="promociones-recompensas"
            element={
              <AdminPromocionesRecompensas />
            }
          />

          <Route
            path="usuarios"
            element={<AdminUsuarios />}
          />

          <Route
            path="usuarios/:id"
            element={<AdminUsuarioDetalle />}
          />

          {/* Gestión de usuarios administrativos */}

          <Route
            path="administradores"
            element={<AdminAdministradores />}
          />

          <Route
            path="bitacora"
            element={<AdminBitacora />}
          />
        </Route>
      </Route>

      {/* ===================================================
          FALLBACK
      =================================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  );
}
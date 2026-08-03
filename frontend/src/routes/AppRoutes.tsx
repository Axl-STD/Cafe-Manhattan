import { Routes, Route } from "react-router-dom";

import ClientLayout from "../layouts/ClientLayout";


import Home from "../pages/client/Home";
import Menu from "../pages/client/Menu";
import Historia from "../pages/client/Historia";
import Recompensas from "../pages/client/Recompensas";
import SobreElCafe from "../pages/client/SobreElCafe";
import ProductoDetalle from "../pages/client/ProductoDetalle";

import Login from "../pages/client/Login";
import Registro from "../pages/client/Registro";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Sitio público */}
      <Route element={<ClientLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/historia" element={<Historia />} />
        <Route path="/recompensas" element={<Recompensas />} />
        <Route path="/sobre-el-cafe" element={<SobreElCafe />} />
        <Route path="/producto/:id" element={<ProductoDetalle />} />
      </Route>

      {/* Autenticación */}
      <Route element={<ClientLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
      </Route>

    </Routes>
  );
}
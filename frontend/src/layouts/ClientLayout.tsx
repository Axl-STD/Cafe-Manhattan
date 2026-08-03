import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ClientLayout() {
  return (
    <div className="min-h-screen bg-[#F5F5DC] flex flex-col">

      <Navbar />

      <main className="flex-1">

        <Outlet />

      </main>

      <Footer />

    </div>
  );
}
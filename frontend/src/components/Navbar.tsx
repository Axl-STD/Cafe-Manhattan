import { NavLink } from "react-router-dom";
import {
  FaCoffee,
  FaHeart,
  FaShoppingCart,
  FaUserCircle,
} from "react-icons/fa";

import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { cantidadProductos } = useCart();

  const linkStyle = ({ isActive }: { isActive: boolean }) =>
    `transition-all duration-300 ${
      isActive
        ? "text-[#C8A165]"
        : "text-white hover:text-[#C8A165]"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-[#4E342E] shadow-xl">

      <div className="max-w-7xl mx-auto px-8">

        <div className="flex items-center justify-between h-20">

          {/* LOGO */}

          <NavLink
            to="/"
            className="flex items-center gap-4"
          >

            <div className="bg-[#C8A165] p-3 rounded-full">

              <FaCoffee
                size={24}
                className="text-[#4E342E]"
              />

            </div>

            <div>

              <h1 className="text-2xl font-black text-white">

                Café Manhattan

              </h1>

              <p className="text-[#F5F5DC] text-sm">

                Premium Coffee

              </p>

            </div>

          </NavLink>

          {/* MENU */}

          <nav className="hidden lg:block">

            <ul className="flex gap-8 font-semibold">

              <li>

                <NavLink
                  to="/"
                  className={linkStyle}
                >

                  Inicio

                </NavLink>

              </li>

              <li>

                <NavLink
                  to="/menu"
                  className={linkStyle}
                >

                  Menú

                </NavLink>

              </li>

              <li>

                <NavLink
                  to="/recompensas"
                  className={linkStyle}
                >

                  Recompensas

                </NavLink>

              </li>

              <li>

                <NavLink
                  to="/historia"
                  className={linkStyle}
                >

                  Historia

                </NavLink>

              </li>

              <li>

                <NavLink
                  to="/sobre-el-cafe"
                  className={linkStyle}
                >

                  Sobre Nosotros

                </NavLink>

              </li>

            </ul>

          </nav>

          {/* ICONOS */}

          <div className="flex items-center gap-5">

            <button
              className="
              text-white
              hover:text-red-400
              transition"
            >

              <FaHeart size={22} />

            </button>

            <NavLink
              to="/carrito"
              className="
              relative
              text-white
              hover:text-[#C8A165]
              transition"
            >

              <FaShoppingCart size={23} />

              {cantidadProductos > 0 && (

                <span
                  className="
                  absolute
                  -top-2
                  -right-3
                  bg-red-500
                  w-6
                  h-6
                  rounded-full
                  flex
                  items-center
                  justify-center
                  text-xs
                  font-bold"
                >

                  {cantidadProductos}

                </span>

              )}

            </NavLink>

            <NavLink
              to="/login"
              className="
              text-white
              hover:text-[#C8A165]
              transition"
            >

              <FaUserCircle size={30} />

            </NavLink>

          </div>

        </div>

      </div>

    </header>
  );
}
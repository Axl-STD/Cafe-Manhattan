import {
  FaTrash,
  FaMinus,
  FaPlus,
  FaShoppingCart,
} from "react-icons/fa";

import { Link } from "react-router-dom";

import { useCart } from "../../context/CartContext";

export default function Carrito() {
  const {
    carrito,
    eliminarProducto,
    aumentarCantidad,
    disminuirCantidad,
    total,
  } = useCart();

  return (
    <section className="min-h-screen bg-[#F5F5DC] py-16">

      <div className="max-w-7xl mx-auto px-6">

        <div className="flex items-center gap-4">

          <FaShoppingCart
            size={38}
            className="text-[#6D4C41]"
          />

          <h1 className="text-5xl font-black text-[#4E342E]">

            Mi Carrito

          </h1>

        </div>

        {carrito.length === 0 ? (

          <div className="bg-white rounded-3xl shadow-xl mt-14 p-20 text-center">

            <h2 className="text-3xl font-bold text-[#4E342E]">

              Tu carrito está vacío ☕

            </h2>

            <p className="text-gray-500 mt-5">

              Agrega algunos cafés para comenzar.

            </p>

            <Link
              to="/menu"
              className="
                inline-block
                mt-10
                bg-[#6D4C41]
                hover:bg-[#4E342E]
                text-white
                px-8
                py-4
                rounded-xl
                transition"
            >

              Ir al Menú

            </Link>

          </div>

        ) : (

          <div className="grid lg:grid-cols-3 gap-10 mt-14">

            {/* PRODUCTOS */}

            <div className="lg:col-span-2 space-y-6">

              {carrito.map((producto) => (

                <div
                  key={producto.id}
                  className="
                  bg-white
                  rounded-3xl
                  shadow-lg
                  p-8
                  flex
                  justify-between
                  items-center"
                >

                  <div className="flex items-center gap-6">

                    <div
                      className="
                      w-28
                      h-28
                      rounded-2xl
                      bg-[#EFE6DD]
                      flex
                      justify-center
                      items-center"
                    >

                      <span className="text-5xl">

                        ☕

                      </span>

                    </div>

                    <div>

                      <h2 className="text-2xl font-bold text-[#4E342E]">

                        {producto.nombre}

                      </h2>

                      <p className="text-gray-500 mt-2">

                        {producto.descripcion}

                      </p>

                      <h3 className="mt-4 text-xl font-bold text-[#6D4C41]">

                        Q {producto.precio}

                      </h3>

                    </div>

                  </div>

                  <div className="flex flex-col items-end gap-5">

                    <button
                      onClick={() => eliminarProducto(producto.id)}
                      className="text-red-500 hover:text-red-700"
                    >

                      <FaTrash size={20} />

                    </button>

                    <div className="flex items-center gap-4">

                      <button
                        onClick={() =>
                          disminuirCantidad(producto.id)
                        }
                        className="
                        w-10
                        h-10
                        rounded-full
                        bg-[#6D4C41]
                        text-white"
                      >

                        <FaMinus />

                      </button>

                      <span className="text-xl font-bold">

                        {producto.cantidad}

                      </span>

                      <button
                        onClick={() =>
                          aumentarCantidad(producto.id)
                        }
                        className="
                        w-10
                        h-10
                        rounded-full
                        bg-[#6D4C41]
                        text-white"
                      >

                        <FaPlus />

                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

            {/* RESUMEN */}

            <div>

              <div className="bg-white rounded-3xl shadow-xl p-8 sticky top-24">

                <h2 className="text-3xl font-bold text-[#4E342E]">

                  Resumen

                </h2>

                <div className="flex justify-between mt-10">

                  <span>

                    Productos

                  </span>

                  <span>

                    {carrito.length}

                  </span>

                </div>

                <div className="border-t my-8"></div>

                <div className="flex justify-between">

                  <h3 className="text-2xl font-bold">

                    Total

                  </h3>

                  <h3 className="text-3xl font-black text-[#6D4C41]">

                    Q {total}

                  </h3>

                </div>

                <Link
                  to="/checkout"
                  className="
                  block
                  mt-10
                  text-center
                  bg-[#C8A165]
                  hover:bg-[#D7B46A]
                  text-[#4E342E]
                  py-4
                  rounded-xl
                  font-bold
                  transition"
                >

                  Finalizar Compra

                </Link>

              </div>

            </div>

          </div>

        )}

      </div>

    </section>
  );
}
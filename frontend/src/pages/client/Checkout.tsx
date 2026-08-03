import { FaCreditCard, FaMapMarkerAlt, FaMoneyBillWave } from "react-icons/fa";
import { useCart } from "../../context/CartContext";

export default function Checkout() {
  const { carrito, total } = useCart();

  return (
    <section className="min-h-screen bg-[#F5F5DC] py-16">

      <div className="max-w-7xl mx-auto px-6">

        <h1 className="text-5xl font-black text-[#4E342E] mb-12">

          Finalizar Compra

        </h1>

        <div className="grid lg:grid-cols-3 gap-10">

          {/* FORMULARIO */}

          <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-10">

            <h2 className="text-3xl font-bold text-[#4E342E]">

              Información del Cliente

            </h2>

            <div className="grid md:grid-cols-2 gap-6 mt-8">

              <input
                type="text"
                placeholder="Nombre"
                className="border-2 rounded-xl p-4 outline-none focus:border-[#C8A165]"
              />

              <input
                type="text"
                placeholder="Apellido"
                className="border-2 rounded-xl p-4 outline-none focus:border-[#C8A165]"
              />

            </div>

            <div className="mt-6">

              <input
                type="email"
                placeholder="Correo electrónico"
                className="w-full border-2 rounded-xl p-4 outline-none focus:border-[#C8A165]"
              />

            </div>

            <div className="mt-6">

              <input
                type="text"
                placeholder="Teléfono"
                className="w-full border-2 rounded-xl p-4 outline-none focus:border-[#C8A165]"
              />

            </div>

            <div className="mt-10">

              <h2 className="text-3xl font-bold text-[#4E342E] flex items-center gap-3">

                <FaMapMarkerAlt />

                Dirección

              </h2>

              <textarea
                rows={4}
                placeholder="Escribe tu dirección..."
                className="w-full mt-5 border-2 rounded-xl p-4 outline-none resize-none focus:border-[#C8A165]"
              />

            </div>

            <div className="mt-10">

              <h2 className="text-3xl font-bold text-[#4E342E] flex items-center gap-3">

                <FaCreditCard />

                Método de Pago

              </h2>

              <div className="grid md:grid-cols-2 gap-5 mt-6">

                <button className="border-2 border-[#6D4C41] rounded-xl p-5 hover:bg-[#6D4C41] hover:text-white transition">

                  Tarjeta

                </button>

                <button className="border-2 border-[#6D4C41] rounded-xl p-5 hover:bg-[#6D4C41] hover:text-white transition flex justify-center items-center gap-3">

                  <FaMoneyBillWave />

                  Efectivo

                </button>

              </div>

            </div>

          </div>

          {/* RESUMEN */}

          <div>

            <div className="bg-white rounded-3xl shadow-xl p-8 sticky top-24">

              <h2 className="text-3xl font-bold text-[#4E342E]">

                Resumen

              </h2>

              <div className="mt-8 space-y-5">

                {carrito.map((item) => (

                  <div
                    key={item.id}
                    className="flex justify-between"
                  >

                    <span>

                      {item.nombre} x {item.cantidad}

                    </span>

                    <span>

                      Q {item.precio * item.cantidad}

                    </span>

                  </div>

                ))}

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

              <button
                className="
                w-full
                mt-10
                bg-[#C8A165]
                hover:bg-[#D7B46A]
                text-[#4E342E]
                py-4
                rounded-xl
                font-bold
                transition"
              >

                Confirmar Pedido

              </button>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}
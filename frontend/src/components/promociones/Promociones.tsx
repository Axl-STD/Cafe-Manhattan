import { Coffee, Cake, Clock } from "lucide-react";
import { Link } from "react-router-dom";

const promociones = [
  {
    id: 1,
    icono: Coffee,
    titulo: "Iced Latte",
    descripcion:
      "Disfruta un 20% de descuento en nuestro Iced Latte durante toda la semana.",
    descuento: "20% OFF",
  },
  {
    id: 2,
    icono: Cake,
    titulo: "Pastel De Chocolate",
    descripcion:
      "Compra cualquier bebida grande y obtén el Pastel De Chocolate al 50% de descuento.",
    descuento: "50% OFF",
  },
  {
    id: 3,
    icono: Clock,
    titulo: "Happy Hour",
    descripcion:
      "De 3:00 PM a 5:00 PM disfruta un 15% de descuento en bebidas frías.",
    descuento: "15% OFF",
  },
];

export default function Promociones() {
  return (
    <section className="py-24 bg-[#F8F5F2]">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-16">

          <span className="text-[#C8A97E] uppercase tracking-[5px] font-semibold">
            Cafetería Manhattan
          </span>

          <h2 className="text-5xl font-bold text-[#4B2E2B] mt-3">
            Promociones Especiales
          </h2>

          <div className="w-24 h-1 bg-[#C8A97E] mx-auto rounded-full mt-5"></div>

          <p className="text-gray-600 text-lg mt-6 max-w-2xl mx-auto">
            Aprovecha nuestras promociones exclusivas y disfruta de una
            experiencia única con el mejor café de la ciudad.
          </p>

        </div>

        <div className="grid lg:grid-cols-3 gap-10">

          {promociones.map((promo) => {
            const Icon = promo.icono;

            return (
              <div
                key={promo.id}
                className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl hover:-translate-y-3 transition duration-300"
              >
                {/* Encabezado */}

                <div className="bg-[#4B2E2B] text-white p-8">

                  <div className="w-16 h-16 rounded-full bg-[#C8A97E] flex items-center justify-center">

                    <Icon
                      size={32}
                      className="text-[#4B2E2B]"
                    />

                  </div>

                  <h3 className="text-3xl font-bold mt-6">

                    {promo.titulo}

                  </h3>

                  <p className="text-4xl font-black text-[#E8DCCB] mt-4">

                    {promo.descuento}

                  </p>

                </div>

                {/* Contenido */}

               <div className="p-8 flex flex-col h-64">

  <p className="text-gray-600 leading-8 flex-grow">
    {promo.descripcion}
  </p>

  <Link
    to="/menu"
    className="mt-6 inline-flex justify-center items-center bg-[#6F4E37] hover:bg-[#4B2E2B] text-white px-6 py-3 rounded-xl transition"
  >
    Ver Menú
  </Link>

</div>

              </div>
            );
          })}

        </div>

      </div>

    </section>
  );
}
import { FaArrowRight, FaStar } from "react-icons/fa";

const favoritos = [
  {
    nombre: "Latte Premium",
    descripcion: "Espresso con leche cremosa y espuma suave.",
    precio: "Q 28.00",
  },
  {
    nombre: "Caramel Macchiato",
    descripcion: "Una mezcla perfecta de café, vainilla y caramelo.",
    precio: "Q 35.00",
  },
  {
    nombre: "Cold Brew",
    descripcion: "Café extraído lentamente para un sabor intenso.",
    precio: "Q 30.00",
  },
];

export default function Favorites() {
  return (
    <section className="py-24 bg-white">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center">

          <h2 className="text-5xl font-black text-[#4E342E]">
            Nuestros Favoritos
          </h2>

          <p className="text-gray-500 mt-5 text-lg">
            Las bebidas más pedidas por nuestros clientes.
          </p>

        </div>

        <div className="grid lg:grid-cols-3 gap-10 mt-16">

          {favoritos.map((cafe) => (

            <div
              key={cafe.nombre}
              className="bg-[#F5F5DC] rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
            >

              {/* FOTO */}

              <div className="h-64 bg-[#D7CCC8] flex flex-col justify-center items-center">

                <div className="w-36 h-36 rounded-full border-4 border-dashed border-[#C8A165] flex items-center justify-center">

                  <span className="text-7xl">

                    ☕

                  </span>

                </div>

                <p className="mt-5 text-[#6D4C41] font-semibold">
                  Tu fotografía aquí
                </p>

              </div>

              <div className="p-8">

                <div className="flex gap-1">

                  {[1,2,3,4,5].map((star)=>(

                    <FaStar
                      key={star}
                      className="text-yellow-400"
                    />

                  ))}

                </div>

                <h3 className="text-3xl font-bold mt-5 text-[#4E342E]">

                  {cafe.nombre}

                </h3>

                <p className="text-gray-500 leading-8 mt-5">

                  {cafe.descripcion}

                </p>

                <div className="flex justify-between items-center mt-8">

                  <span className="text-3xl font-bold text-[#6D4C41]">

                    {cafe.precio}

                  </span>

                  <button
                    className="
                    bg-[#6D4C41]
                    hover:bg-[#4E342E]
                    text-white
                    px-6
                    py-3
                    rounded-xl
                    flex
                    items-center
                    gap-3
                    transition"
                  >

                    Ordenar

                    <FaArrowRight/>

                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}
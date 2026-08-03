import {
  FaCoffee,
  FaLeaf,
  FaClock
} from "react-icons/fa";

export default function Features() {
  return (
    <section className="py-24 bg-[#F5F5DC]">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center">

          <h2 className="text-5xl font-black text-[#4E342E]">

            Nuestra Especialidad

          </h2>

          <p className="text-gray-600 mt-5 text-lg">

            Cada bebida está preparada con ingredientes de alta calidad.

          </p>

        </div>

        <div className="grid md:grid-cols-3 gap-10 mt-16">

          <div className="bg-white rounded-3xl p-10 shadow-lg hover:shadow-2xl transition">

            <FaCoffee
              size={45}
              className="text-[#C8A165]"
            />

            <h3 className="text-2xl font-bold mt-6 text-[#4E342E]">

              Café Artesanal

            </h3>

            <p className="text-gray-500 mt-5 leading-8">

              Granos seleccionados cuidadosamente
              para ofrecer el mejor sabor.

            </p>

          </div>

          <div className="bg-white rounded-3xl p-10 shadow-lg hover:shadow-2xl transition">

            <FaLeaf
              size={45}
              className="text-[#C8A165]"
            />

            <h3 className="text-2xl font-bold mt-6 text-[#4E342E]">

              Ingredientes Frescos

            </h3>

            <p className="text-gray-500 mt-5 leading-8">

              Smoothies y bebidas preparadas
              con fruta fresca.

            </p>

          </div>

          <div className="bg-white rounded-3xl p-10 shadow-lg hover:shadow-2xl transition">

            <FaClock
              size={45}
              className="text-[#C8A165]"
            />

            <h3 className="text-2xl font-bold mt-6 text-[#4E342E]">

              Atención Rápida

            </h3>

            <p className="text-gray-500 mt-5 leading-8">

              Preparamos tu bebida
              en pocos minutos.

            </p>

          </div>

        </div>

      </div>

    </section>
  );
}
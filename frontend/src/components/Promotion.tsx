import { FaArrowRight } from "react-icons/fa";

export default function Promotion() {
  return (
    <section className="py-24 bg-[#4E342E]">

      <div className="max-w-7xl mx-auto px-6">

        <div className="grid lg:grid-cols-2 gap-14 items-center">

          {/* TEXTO */}

          <div>

            <span className="uppercase tracking-[5px] text-[#C8A165] font-bold">

              Promoción Especial

            </span>

            <h2 className="text-6xl font-black text-white mt-6">

              2x1 en Cappuccino

            </h2>

            <p className="text-[#F5F5DC] mt-8 text-xl leading-9">

              Todos los martes disfruta de nuestra promoción
              especial y comparte el mejor café con quien más quieras.

            </p>

            <button
              className="
                mt-10
                bg-[#C8A165]
                hover:bg-[#D7B46A]
                text-[#4E342E]
                px-8
                py-4
                rounded-xl
                font-bold
                flex
                items-center
                gap-3
                transition
              "
            >
              Ordenar Ahora

              <FaArrowRight/>

            </button>

          </div>

          {/* FOTO */}

          <div>

            <div
              className="
                h-[450px]
                rounded-3xl
                bg-[#8D6E63]
                border-4
                border-dashed
                border-[#C8A165]
                flex
                flex-col
                justify-center
                items-center
                shadow-2xl
              "
            >

              <span className="text-8xl">

                ☕

              </span>

              <h2 className="text-white text-4xl font-bold mt-8">

                Imagen Promocional

              </h2>

              <p className="text-[#F5F5DC] mt-5 text-center px-8">

                Aquí colocarás una fotografía
                de la promoción del día.

              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section className="bg-gradient-to-r from-[#4E342E] via-[#5D4037] to-[#6D4C41]">

      <div className="max-w-7xl mx-auto px-8 py-24">

        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* TEXTO */}

          <motion.div

            initial={{ opacity: 0, x: -60 }}

            animate={{ opacity: 1, x: 0 }}

            transition={{ duration: .8 }}

          >

            <span className="uppercase tracking-[6px] text-[#C8A165] font-bold">

              Bienvenido

            </span>

            <h1 className="text-6xl lg:text-7xl font-black text-white mt-6 leading-tight">

              Café Manhattan

            </h1>

            <p className="text-[#F5F5DC] text-xl leading-9 mt-8">

              Vive una experiencia única con cafés artesanales,
              smoothies naturales y bebidas preparadas con pasión.
              Cada taza está hecha para disfrutar un momento especial.

            </p>

            <div className="flex gap-5 mt-10">

              <button
                className="
                bg-[#C8A165]
                hover:bg-[#D7B46A]
                text-[#4E342E]
                px-8
                py-4
                rounded-xl
                font-bold
                transition
                shadow-xl"
              >
                Ver Menú
              </button>

              <button
                className="
                border-2
                border-[#C8A165]
                text-[#C8A165]
                px-8
                py-4
                rounded-xl
                hover:bg-[#C8A165]
                hover:text-[#4E342E]
                transition"
              >
                Promociones
              </button>

            </div>

          </motion.div>

          {/* IMAGEN */}

          <motion.div

            initial={{ opacity: 0, x: 60 }}

            animate={{ opacity: 1, x: 0 }}

            transition={{ duration: .8 }}

          >

            <div
              className="
              bg-[#8D6E63]
              rounded-3xl
              h-[520px]
              border-4
              border-dashed
              border-[#C8A165]
              flex
              flex-col
              justify-center
              items-center
              shadow-2xl"
            >

              <span className="text-8xl">
                ☕
              </span>

              <h2 className="text-white text-3xl font-bold mt-8">
                Tu fotografía irá aquí
              </h2>

              <p className="text-[#F5F5DC] mt-4 text-center px-8">
                Cuando tengas las imágenes solamente
                reemplazaremos este cuadro por la fotografía.
              </p>

            </div>

          </motion.div>

        </div>

      </div>

    </section>
  );
}
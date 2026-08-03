import { Link } from "react-router-dom";

export default function CTA() {
  return (
    <section className="bg-[#F5F5DC] py-24">

      <div className="max-w-5xl mx-auto px-6">

        <div className="bg-[#4E342E] rounded-3xl p-16 text-center shadow-2xl">

          <h2 className="text-5xl font-black text-white">

            ¿Listo para disfrutar el mejor café?

          </h2>

          <p className="text-[#F5F5DC] mt-8 text-xl leading-9">

            Descubre nuestras bebidas preparadas por baristas
            apasionados por el café.

          </p>

          <Link
            to="/menu"
            className="
            inline-block
            mt-10
            bg-[#C8A165]
            hover:bg-[#D7B46A]
            text-[#4E342E]
            font-bold
            px-10
            py-5
            rounded-xl
            transition"
          >

            Ver Menú

          </Link>

        </div>

      </div>

    </section>
  );
}
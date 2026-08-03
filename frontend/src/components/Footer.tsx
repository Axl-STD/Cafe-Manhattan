import {
  FaFacebook,
  FaInstagram,
  FaCoffee
} from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-[#4E342E] text-white mt-20">

      <div className="max-w-7xl mx-auto px-8 py-14">

        <div className="grid md:grid-cols-3 gap-10">

          <div>

            <div className="flex items-center gap-3">

              <FaCoffee
                className="text-[#C8A165]"
                size={28}
              />

              <h2 className="text-2xl font-bold">

                Café Manhattan

              </h2>

            </div>

            <p className="mt-5 text-[#F5F5DC] leading-8">

              Donde cada taza cuenta una historia.
              Café artesanal preparado con pasión.

            </p>

          </div>

          <div>

            <h3 className="font-bold text-xl">

              Contacto

            </h3>

            <p className="mt-4">

              📍 Guatemala

            </p>

            <p>

              📞 +502 5555-5555

            </p>

            <p>

              ✉ contacto@cafemanhattan.com

            </p>

          </div>

          <div>

            <h3 className="font-bold text-xl">

              Síguenos

            </h3>

            <div className="flex gap-5 mt-5">

              <FaFacebook
                className="cursor-pointer hover:text-[#C8A165]"
                size={28}
              />

              <FaInstagram
                className="cursor-pointer hover:text-[#C8A165]"
                size={28}
              />

            </div>

          </div>

        </div>

        <div className="border-t border-[#8D6E63] mt-10 pt-6 text-center text-[#F5F5DC]">

          © 2026 Café Manhattan.
          Todos los derechos reservados.

        </div>

      </div>

    </footer>
  );
}
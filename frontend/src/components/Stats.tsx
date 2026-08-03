import {
  FaCoffee,
  FaUsers,
  FaAward,
  FaSmile,
} from "react-icons/fa";

const stats = [
  {
    icon: <FaCoffee size={42} />,
    number: "14+",
    title: "Bebidas",
  },
  {
    icon: <FaUsers size={42} />,
    number: "1,200+",
    title: "Clientes Felices",
  },
  {
    icon: <FaAward size={42} />,
    number: "5 ★",
    title: "Calificación",
  },
  {
    icon: <FaSmile size={42} />,
    number: "100%",
    title: "Satisfacción",
  },
];

export default function Stats() {
  return (
    <section className="bg-[#F5F5DC] py-24">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center">

          <h2 className="text-5xl font-black text-[#4E342E]">

            ¿Por qué Café Manhattan?

          </h2>

          <p className="text-gray-500 mt-5 text-lg">

            Nos apasiona ofrecer una experiencia inolvidable.

          </p>

        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mt-16">

          {stats.map((item) => (

            <div
              key={item.title}
              className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition duration-300 p-10 text-center"
            >

              <div className="text-[#C8A165] flex justify-center">

                {item.icon}

              </div>

              <h3 className="text-5xl font-black mt-6 text-[#4E342E]">

                {item.number}

              </h3>

              <p className="text-gray-500 mt-3">

                {item.title}

              </p>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}
import { FaHeart, FaShoppingCart, FaStar } from "react-icons/fa";
import type { Product } from "../data/products";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { agregarProducto } = useCart();

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group">

      {/* Badge */}
      <div className="absolute z-10 m-4">
        <span className="bg-[#C8A165] text-[#4E342E] text-xs font-bold px-4 py-2 rounded-full shadow">
          ⭐ Más vendido
        </span>
      </div>

      {/* Imagen */}
      <div className="h-64 bg-[#EFE6DD] flex flex-col items-center justify-center overflow-hidden">

        <div className="w-40 h-40 rounded-full border-4 border-dashed border-[#C8A165] flex items-center justify-center group-hover:scale-110 transition duration-500">

          <span className="text-7xl">
            ☕
          </span>

        </div>

        <p className="mt-5 text-[#6D4C41] font-semibold">
          Tu fotografía aquí
        </p>

      </div>

      {/* Contenido */}

      <div className="p-6">

        <div className="flex justify-between items-start">

          <div>

            <h2 className="text-2xl font-bold text-[#4E342E]">
              {product.nombre}
            </h2>

            <p className="text-sm text-[#8D6E63] mt-1">
              {product.categoria}
            </p>

          </div>

          <button className="text-gray-400 hover:text-red-500 transition">
            <FaHeart size={22} />
          </button>

        </div>

        <p className="text-gray-500 mt-4 leading-7 min-h-[70px]">
          {product.descripcion}
        </p>

        {/* Estrellas */}

        <div className="flex gap-1 mt-4">

          {Array.from({ length: product.rating }).map((_, index) => (
            <FaStar
              key={index}
              className="text-yellow-400"
            />
          ))}

        </div>

        {/* Precio */}

        <div className="mt-6 flex justify-between items-center">

          <div>

            <span className="text-gray-400 text-sm">
              Precio
            </span>

            <h3 className="text-3xl font-black text-[#6D4C41]">
              Q {product.precio}.00
            </h3>

          </div>

        </div>

        {/* Botones */}

        <div className="flex gap-3 mt-6">

          <button
            onClick={() => agregarProducto(product)}
            className="flex-1 bg-[#6D4C41] hover:bg-[#4E342E] text-white rounded-xl py-3 font-semibold flex justify-center items-center gap-3 transition"
          >
            <FaShoppingCart />

            Agregar

          </button>

          <Link
            to={`/producto/${product.id}`}
            className="border-2 border-[#6D4C41] text-[#6D4C41] hover:bg-[#6D4C41] hover:text-white rounded-xl px-5 flex items-center justify-center transition"
          >
            Ver
          </Link>

        </div>

      </div>

    </div>
  );
}
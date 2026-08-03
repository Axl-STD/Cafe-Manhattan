import { useMemo, useState } from "react";

import SearchBar from "../../components/SearchBar";
import CategoryFilter from "../../components/CategoryFilter";
import ProductCard from "../../components/ProductCard";

import { products } from "../../data/products";

export default function Menu() {
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState("Todos");

  const productosFiltrados = useMemo(() => {
    return products.filter((producto) => {
      const coincideCategoria =
        categoria === "Todos" ||
        producto.categoria === categoria;

      const coincideBusqueda =
        producto.nombre
          .toLowerCase()
          .includes(search.toLowerCase());

      return coincideCategoria && coincideBusqueda;
    });
  }, [search, categoria]);

  return (
    <section className="bg-[#F5F5DC] min-h-screen">

      <div className="max-w-7xl mx-auto px-6 py-20">

        {/* TITULO */}

        <div className="text-center">

          <span className="uppercase tracking-[5px] text-[#C8A165] font-bold">

            Café Manhattan

          </span>

          <h1 className="text-5xl lg:text-6xl font-black text-[#4E342E] mt-4">

            Nuestro Menú

          </h1>

          <p className="text-gray-600 mt-5 text-lg max-w-3xl mx-auto">

            Descubre nuestra variedad de cafés artesanales,
            smoothies naturales y bebidas refrescantes.

          </p>

        </div>

        {/* BUSCADOR */}

        <div className="flex justify-center mt-14">

          <SearchBar
            value={search}
            onChange={setSearch}
          />

        </div>

        {/* CATEGORIAS */}

        <div className="mt-10">

          <CategoryFilter
            selected={categoria}
            onSelect={setCategoria}
          />

        </div>

        {/* PRODUCTOS */}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10 mt-16">

          {productosFiltrados.length > 0 ? (

            productosFiltrados.map((producto) => (

              <ProductCard

                key={producto.id}

                product={producto}

              />

            ))

          ) : (

            <div className="col-span-full text-center py-20">

              <h2 className="text-3xl font-bold text-[#4E342E]">

                No encontramos esa bebida ☕

              </h2>

            </div>

          )}

        </div>

      </div>

    </section>
  );
}
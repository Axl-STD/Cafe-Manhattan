import { Coffee, Heart, ShoppingBag } from "lucide-react";

export default function PerfilStats() {

  return (

    <div className="grid md:grid-cols-3 gap-5">

      <div className="bg-white rounded-2xl shadow p-6 text-center">

        <Coffee
          className="mx-auto text-[#6F4E37]"
          size={38}
        />

        <h3 className="font-bold mt-3">
          Puntos
        </h3>

        <p className="text-4xl font-bold mt-2">
          0
        </p>

      </div>

      <div className="bg-white rounded-2xl shadow p-6 text-center">

        <Heart
          className="mx-auto text-red-500"
          size={38}
        />

        <h3 className="font-bold mt-3">
          Favoritos
        </h3>

        <p className="text-4xl font-bold mt-2">
          0
        </p>

      </div>

      <div className="bg-white rounded-2xl shadow p-6 text-center">

        <ShoppingBag
          className="mx-auto text-[#6F4E37]"
          size={38}
        />

        <h3 className="font-bold mt-3">
          Pedidos
        </h3>

        <p className="text-4xl font-bold mt-2">
          0
        </p>

      </div>

    </div>

  );

}
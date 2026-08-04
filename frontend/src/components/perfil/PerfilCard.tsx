import {
  UserCircle,
  Mail,
  Phone,
  MapPin,
  Coffee,
  Heart,
  ShoppingBag
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PerfilCard() {
  const { usuario } = useAuth();

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden">

      {/* Encabezado */}
      <div className="bg-[#4B2E2B] text-white p-8 text-center">

        <UserCircle
          size={120}
          className="mx-auto mb-4"
        />

        <h2 className="text-3xl font-bold">
          {usuario?.nombre}
        </h2>

        <p className="capitalize text-amber-200">
          {usuario?.rol}
        </p>

      </div>

      {/* Información */}
      <div className="p-8">

        <h3 className="text-2xl font-semibold text-[#4B2E2B] mb-6">
          Información Personal
        </h3>

        <div className="grid md:grid-cols-2 gap-6">

          <div className="flex items-center gap-3">
            <Mail className="text-[#6F4E37]" />
            <div>
              <p className="font-semibold">Correo</p>
              <p>{usuario?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="text-[#6F4E37]" />
            <div>
              <p className="font-semibold">Teléfono</p>
              <p>{usuario?.telefono || "No registrado"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="text-[#6F4E37]" />
            <div>
              <p className="font-semibold">Dirección</p>
              <p>{usuario?.direccion || "No registrada"}</p>
            </div>
          </div>

        </div>

        {/* Estadísticas */}

        <div className="grid grid-cols-3 gap-6 mt-10">

          <div className="bg-amber-50 rounded-2xl p-5 text-center">

            <Coffee className="mx-auto text-[#6F4E37]" />

            <p className="text-3xl font-bold mt-2">
              {usuario?.puntos || 0}
            </p>

            <p>Puntos</p>

          </div>

          <div className="bg-red-50 rounded-2xl p-5 text-center">

            <Heart className="mx-auto text-red-500" />

            <p className="text-3xl font-bold mt-2">
              0
            </p>

            <p>Favoritos</p>

          </div>

          <div className="bg-blue-50 rounded-2xl p-5 text-center">

            <ShoppingBag className="mx-auto text-blue-600" />

            <p className="text-3xl font-bold mt-2">
              0
            </p>

            <p>Pedidos</p>

          </div>

        </div>

        <div className="flex justify-center mt-10">

          <button
            className="bg-[#6F4E37] hover:bg-[#5B3E2D] text-white px-8 py-3 rounded-xl transition"
          >
            Editar Perfil
          </button>

        </div>

      </div>

    </div>
  );
}
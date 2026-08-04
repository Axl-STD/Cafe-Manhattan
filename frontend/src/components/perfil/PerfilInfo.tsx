import { Mail, Phone, MapPin } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PerfilInfo() {

  const { usuario } = useAuth();

  return (

    <div className="bg-white rounded-3xl shadow-md p-8">

      <h2 className="text-2xl font-bold text-[#4B2E2B] mb-6">
        Información Personal
      </h2>

      <div className="space-y-5">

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

      <button
        className="mt-8 bg-[#6F4E37] text-white px-6 py-3 rounded-xl hover:bg-[#5c3d2f]"
      >
        Editar Perfil
      </button>

    </div>

  );

}
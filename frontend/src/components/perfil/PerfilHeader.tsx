import { UserCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PerfilHeader() {
  const { usuario } = useAuth();

  return (
    <div className="bg-white rounded-3xl shadow-md p-8 text-center">

      <UserCircle
        size={110}
        className="mx-auto text-[#6F4E37]"
      />

      <h2 className="text-3xl font-bold mt-4">
        {usuario?.nombre}
      </h2>

      <span className="inline-block mt-2 bg-[#6F4E37] text-white px-4 py-1 rounded-full capitalize">
        {usuario?.rol}
      </span>

    </div>
  );
}
import PerfilCard from "../../components/perfil/PerfilCard";

export default function Perfil() {
  return (
    <main className="min-h-screen bg-[#F8F5F2] py-10">
      <div className="max-w-6xl mx-auto px-4">

        {/* Encabezado */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#4B2E2B]">
            Mi Perfil
          </h1>

          <p className="text-gray-600 mt-2">
            Consulta tu información personal, tus puntos acumulados,
            productos favoritos y el resumen de tus pedidos.
          </p>
        </div>

        {/* Tarjeta del perfil */}
        <PerfilCard />

      </div>
    </main>
  );
}
import ProfileHeader from "../../components/perfil/ProfileHeader";
import ProfileInfo from "../../components/perfil/ProfileInfo";
import ProfileStats from "../../components/perfil/ProfileStats";
import ProfileLevel from "../../components/perfil/ProfileLevel";
import ProfileActivity from "../../components/perfil/ProfileActivity";

export default function Perfil() {

    // Datos simulados
    // Más adelante estos vendrán del backend

    const puntos = 350;
    const favoritos = 4;
    const pedidos = 18;

    const actividad = [
        {
            id: 1,
            producto: "Latte Vainilla",
            fecha: "15 de agosto de 2026",
            total: 38,
            estado: "Completado",
        },
        {
            id: 2,
            producto: "Cappuccino",
            fecha: "10 de agosto de 2026",
            total: 32,
            estado: "Completado",
        },
    ];

    return (
        <div className="relative flex-grow min-h-screen flex flex-col">

            {/* Fondo */}
            <div className="fixed inset-0 z-0">

                <img
                    src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                    alt="Cafetería Manhattan"
                    className="w-full h-full object-cover scale-105 transition-transform duration-[10000ms] hover:scale-100"
                />

                <div className="absolute inset-0 bg-black/20"></div>

            </div>

            {/* Contenido */}
            <div className="relative z-10 flex-grow pt-16 pb-20">

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Encabezado */}
                    <ProfileHeader />

                    {/* Información */}
                    <ProfileInfo />

                    {/* Estadísticas */}
                    <ProfileStats
                        puntos={puntos}
                        favoritos={favoritos}
                        pedidos={pedidos}
                    />

                    {/* Nivel */}
                    <ProfileLevel
                        puntos={puntos}
                    />

                    {/* Actividad */}
                    <ProfileActivity
                        pedidos={actividad}
                    />

                </div>

            </div>

        </div>
    );
}
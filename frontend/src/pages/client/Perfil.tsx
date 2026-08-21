import ProfileHeader from "../../components/perfil/ProfileHeader";
import ProfileInfo from "../../components/perfil/ProfileInfo";
import ProfileStats from "../../components/perfil/ProfileStats";
import ProfileLevel from "../../components/perfil/ProfileLevel";
import ProfileActivity from "../../components/perfil/ProfileActivity";
import { useState, useEffect } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Perfil() {
    const { usuario, actualizarUsuario } = useAuth();
    const [actividad, setActividad] = useState<any[]>([]);
    const [puntos, setPuntos] = useState(0);

    useEffect(() => {
        let intervalo: any;
        if (usuario) {
            const fetchActividad = async () => {
                let pedidosActivos: any[] = [];
                try {
                    const res = await api.get('/pedidos');
                    const activos = res.data.filter((p: any) => ['Pendiente', 'En preparación', 'En camino'].includes(p.estado));
                    const mapeados = activos.map((p: any) => ({
                        id: p.id,
                        producto: `Pedido #${p.id}`,
                        fecha: new Date(p.creado_en).toLocaleDateString(),
                        total: parseFloat(p.total),
                        estado: p.estado
                    }));
                    pedidosActivos = [...mapeados];
                } catch (err) {
                    console.error("Error al obtener pedidos:", err);
                }

                try {
                    const res = await api.get('/cliente/perfil');
                    setPuntos(res.data.puntos || 0);
                    actualizarUsuario(res.data);
                } catch (err) {
                    console.error("Error al obtener perfil completo:", err);
                }
            };
            fetchActividad();
            intervalo = setInterval(fetchActividad, 5000); // Polling cada 5 segundos
        }
        return () => clearInterval(intervalo);
    }, [usuario]);

    const favoritos = 0;
    const pedidos = actividad.length;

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
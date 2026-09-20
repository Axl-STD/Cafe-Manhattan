import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import RewardHeader from "../../components/recompensas/RewardHeader";
import RewardProgress from "../../components/recompensas/RewardProgress";
import RewardCards from "../../components/recompensas/RewardCards";
import { Lock, ShoppingBag } from "lucide-react";
import api from "../../api/axios";

export default function Recompensas() {
    const { usuario, actualizarUsuario } = useAuth();
    const [puntos, setPuntos] = useState<number>(0);
    const [cargandoPuntos, setCargandoPuntos] = useState<boolean>(true);

    useEffect(() => {
        if (usuario) {
            setCargandoPuntos(true);
            api.get('/cliente/perfil')
                .then(res => {
                    const freshPuntos = Number(res.data.puntos ?? 0);
                    setPuntos(freshPuntos);
                    actualizarUsuario({ puntos: freshPuntos });
                })
                .catch(err => {
                    console.error("Error obteniendo puntos", err);
                    setPuntos(usuario.puntos ?? 0);
                })
                .finally(() => setCargandoPuntos(false));
        } else {
            setCargandoPuntos(false);
        }
    }, [usuario?.id]);

    return (
        <div className="flex-grow py-12 px-4 sm:px-6 lg:px-8 text-[#382320] min-h-[85vh] animate-fade-in relative">
            <div className="max-w-5xl mx-auto">
                
                <RewardHeader />

                {!usuario ? (
                    <div className="flex flex-col items-center justify-center text-center bg-white/65 backdrop-blur-2xl rounded-[2.5rem] p-10 border border-white/80 shadow-[0_8px_32px_-4px_rgba(56,35,32,0.10),0_32px_80px_-12px_rgba(140,103,86,0.18)] my-8 text-[#382320] relative overflow-hidden">
                        {/* Luz interna cálida */}
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-32 bg-[#8c6756]/10 rounded-full blur-[60px]"></div>
                        </div>
                        <div className="relative z-10 flex flex-col items-center">
                            {/* mx-auto añadido aquí */}
                            <div className="w-16 h-16 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-[#8c6756] mx-auto mb-4 shadow-sm border border-white/80">
                                <Lock size={32} />
                            </div>
                            <h2 className="text-3xl font-extrabold text-[#382320] font-display mb-3">Inicia sesión para acumular puntos</h2>
                            <p className="text-stone-500 max-w-md mb-6 text-base font-medium">Descubre cuántos puntos has acumulado y canjéalos por tus bebidas y alimentos favoritos.</p>
                            <Link to="/login" className="bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold py-3.5 px-8 rounded-2xl transition-all shadow-md active:scale-95 text-sm uppercase tracking-wider">
                                Iniciar Sesión
                            </Link>
                        </div>
                    </div>
                ) : cargandoPuntos ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-10 h-10 border-4 border-[#8c6756] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    puntos === 0 ? (
                        <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-10 border border-white/80 shadow-sm text-center my-8 animate-fade-in text-[#382320]">
                            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center text-[#8c6756] mx-auto mb-4">
                                <ShoppingBag size={32} />
                            </div>
                            <h3 className="text-2xl font-extrabold text-[#382320] mb-2 font-display">Empieza a comprar para acumular puntos</h3>
                            <p className="text-stone-500 mb-6 font-medium max-w-md mx-auto text-sm">Cada compra que realizas te acerca a obtener recompensas exclusivas y productos gratis.</p>
                            <Link to="/menu" className="inline-block bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold py-3.5 px-8 rounded-2xl transition-all shadow-md active:scale-95 text-sm uppercase tracking-wider">
                                Ir al Menú
                            </Link>
                        </div>
                    ) : (
                        <RewardProgress puntos={puntos} />
                    )
                )}

                <RewardCards puntosUsuario={usuario ? puntos : 0} />
            </div>
        </div>
    );
}
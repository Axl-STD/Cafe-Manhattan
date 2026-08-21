import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import RewardHeader from "../../components/recompensas/RewardHeader";
import RewardProgress from "../../components/recompensas/RewardProgress";
import RewardCards from "../../components/recompensas/RewardCards";
import RewardInfo from "../../components/recompensas/RewardInfo";
import { Lock, ShoppingBag } from "lucide-react";
import api from "../../api/axios";

export default function Recompensas() {
    const { usuario } = useAuth();
    
    const [puntos, setPuntos] = useState(0);

    useEffect(() => {
        if (usuario) {
            api.get('/cliente/puntos')
                .then(res => setPuntos(res.data.puntos))
                .catch(err => console.error("Error obteniendo puntos", err));
        }
    }, [usuario]);

    return (
        <div className="relative flex-grow min-h-screen flex flex-col">
            {/* Imagen de fondo */}
            <div className="fixed inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                    className="w-full h-full object-cover"
                    alt="Cafe"
                />
                <div className="absolute inset-0 bg-black/40"></div>
            </div>

            <div className="relative z-10 pt-16 pb-20 flex-grow flex flex-col">
                <div className="max-w-7xl mx-auto px-4 w-full">
                    
                    <RewardHeader />
                    
                    {!usuario ? (
                        // Estado cuando no hay sesión iniciada (reemplaza al progreso de puntos)
                        <div className="flex flex-col items-center justify-center text-center bg-white/10 backdrop-blur-md rounded-3xl p-10 border border-white/20 shadow-xl my-10">
                            <Lock size={48} className="text-white mb-4 opacity-80" />
                            <h2 className="text-3xl font-display font-bold text-white mb-3">Inicia sesión para acumular puntos</h2>
                            <p className="text-white/80 max-w-md mb-6 text-lg">Descubre cuántos puntos has acumulado y canjéalos por tus bebidas y postres favoritos.</p>
                            <Link to="/login" className="bg-coffee-600 hover:bg-coffee-700 text-white font-bold py-3 px-8 rounded-full transition-all shadow-lg text-lg">
                                Iniciar Sesión
                            </Link>
                        </div>
                    ) : (
                        // Estado cuando sí hay sesión iniciada
                        puntos === 0 ? (
                            // Estado cuando hay sesión pero los puntos son 0
                            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-10 border border-white/20 shadow-xl text-center my-10 animate-fade-in">
                                <ShoppingBag size={56} className="text-white mx-auto mb-4 opacity-80" />
                                <h3 className="text-2xl font-bold text-white mb-2 font-display">Empieza a comprar para acumular puntos</h3>
                                <p className="text-white/80 mb-6">Cada compra que realizas te acerca a obtener recompensas exclusivas y productos gratis.</p>
                                <Link to="/menu" className="inline-block bg-white text-coffee-900 font-bold py-3 px-8 rounded-full transition-all hover:scale-105 shadow-md">
                                    Ir al Menú
                                </Link>
                            </div>
                        ) : (
                            <RewardProgress puntos={puntos} />
                        )
                    )}
                    
                    <RewardCards puntosUsuario={usuario ? puntos : 0} />
                    <RewardInfo />
                </div>
            </div>
        </div>
    );
}
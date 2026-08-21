import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { ShoppingBag, X } from "lucide-react";
import api from "../../api/axios";

interface Recompensa {
    id:number;
    nombre:string;
    descripcion:string;
    puntos_requeridos:number;
    imagen_url?:string;
}

interface Props{
    puntosUsuario:number;
}

export default function RewardCards({puntosUsuario}:Props){
    const { usuario } = useAuth();
    const { items } = useCart();
    const navigate = useNavigate();

    const [recompensas, setRecompensas] = useState<Recompensa[]>([]);
    const [mostrarAlerta, setMostrarAlerta] = useState(false);

    useEffect(() => {
        api.get('/recompensas')
            .then(res => setRecompensas(res.data))
            .catch(err => console.error("Error cargando recompensas", err));
    }, []);

    const handleCanjear = (recompensa: Recompensa) => {
        if (items.length === 0) {
            setMostrarAlerta(true);
            return;
        }
        navigate('/checkout', { 
            state: { 
                recompensaId: recompensa.id,
                puntosRequeridos: recompensa.puntos_requeridos,
                recompensaNombre: recompensa.nombre 
            } 
        });
    };

    return(
        <div className="grid md:grid-cols-3 gap-8 mt-10">
            {recompensas.map((recompensa)=>{
                const desbloqueada = usuario ? puntosUsuario >= recompensa.puntos_requeridos : false;

                return(
                    <div
                        key={recompensa.id}
                        className="bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-white/40 flex flex-col"
                    >
                        <div className="relative h-56 overflow-hidden">
                            {recompensa.imagen_url ? (
                                <img
                                    src={recompensa.imagen_url}
                                    alt={recompensa.nombre}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                                    <span className="text-gray-500 font-medium">Sin imagen</span>
                                </div>
                            )}
                            <div className={`absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-semibold
                            ${desbloqueada
                                ? "bg-[#6F4E37] text-white"
                                : "bg-white text-[#4B2E2B]"}`}>
                                {desbloqueada ? "Disponible" : `${recompensa.puntos_requeridos} pts`}
                            </div>
                        </div>
                        <div className="p-6 flex flex-col flex-grow">
                            <h3 className="text-2xl font-bold text-coffee-950">
                                {recompensa.nombre}
                            </h3>
                            <p className="text-coffee-700 mt-4 flex-grow">
                                {recompensa.descripcion}
                            </p>
                            <button
                                disabled={!desbloqueada}
                                onClick={() => handleCanjear(recompensa)}
                                className={`mt-8 py-3 rounded-xl transition font-medium shadow-sm
                                ${desbloqueada
                                    ? "bg-coffee-900 text-white hover:bg-coffee-800 hover:shadow-md"
                                    : !usuario 
                                        ? "bg-coffee-100 text-coffee-800 cursor-not-allowed border border-coffee-200"
                                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                                }`}
                            >
                                {desbloqueada
                                    ? "Canjear recompensa"
                                    : !usuario 
                                        ? "Inicia sesión para canjear"
                                        : "Bloqueada"}
                            </button>
                        </div>
                    </div>
                )
            })}

            {/* Custom Alert Modal for Empty Cart */}
            {mostrarAlerta && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl relative text-center border border-coffee-100">
                        <button 
                            onClick={() => setMostrarAlerta(false)} 
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-2"
                        >
                            <X size={20} />
                        </button>
                        
                        <div className="bg-coffee-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 mt-4">
                            <ShoppingBag size={40} className="text-coffee-600" />
                        </div>
                        
                        <h3 className="text-2xl font-bold text-coffee-950 mb-3 font-display">Carrito Vacío</h3>
                        <p className="text-coffee-700 mb-8">
                            Para poder aplicar el descuento de tus puntos, primero necesitas agregar deliciosos productos a tu carrito.
                        </p>
                        
                        <Link 
                            to="/menu"
                            className="block w-full py-3.5 bg-coffee-900 text-white font-bold rounded-xl hover:bg-black transition-all shadow-md"
                        >
                            Ir al Menú
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )
}
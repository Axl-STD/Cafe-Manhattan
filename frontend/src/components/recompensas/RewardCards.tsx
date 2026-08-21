import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { ShoppingBag, X, Coffee } from "lucide-react";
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
    const { items, agregarAlCarrito } = useCart();
    const navigate = useNavigate();

    const [recompensas, setRecompensas] = useState<Recompensa[]>([]);
    const [mostrarAlerta, setMostrarAlerta] = useState(false);
    const [exitoToast, setExitoToast] = useState<string | null>(null);

    useEffect(() => {
        api.get('/recompensas')
            .then(res => setRecompensas(res.data))
            .catch(err => console.error("Error cargando recompensas", err));
    }, []);

    const handleCanjear = (recompensa: any) => {
        if (items.length === 0) {
            setMostrarAlerta(true);
            return;
        }

        const nombreProd = recompensa.nombre_producto || recompensa.nombre || 'Producto Recompensa';
        const recId = recompensa.recompensa_id || recompensa.id;
        const prodId = recompensa.producto_id || recompensa.id;

        agregarAlCarrito({
            id: Number(prodId),
            nombre: `${nombreProd} (Canje)`,
            precio: 0.01,
            imagen: recompensa.imagen_url || '',
            cantidad: 1,
            es_canje: true,
            recompensa_id: Number(recId),
            puntos_requeridos: Number(recompensa.puntos_requeridos)
        });

        setExitoToast(`¡${nombreProd} agregada a tu carrito!`);
        setTimeout(() => setExitoToast(null), 3500);
    };

    return(
        <div className="grid md:grid-cols-3 gap-8 mt-10">
            {recompensas.map((recompensa: any)=>{
                const desbloqueada = usuario ? puntosUsuario >= recompensa.puntos_requeridos : false;
                const nombreMostrar = recompensa.nombre_producto || recompensa.nombre || 'Recompensa';

                return(
                    <div
                        key={recompensa.recompensa_id || recompensa.id}
                        className="bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-white/40 flex flex-col"
                    >
                        <div className="relative h-56 overflow-hidden">
                            {recompensa.imagen_url ? (
                                <img
                                    src={recompensa.imagen_url}
                                    alt={nombreMostrar}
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
                                {nombreMostrar}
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

            {/* Modal Emergente Estilo Apple Glassmorphism de Carrito Vacío */}
            {mostrarAlerta && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-lg animate-fade-in"
                    onClick={() => setMostrarAlerta(false)}
                >
                    <div 
                        className="bg-white/70 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] relative text-center border border-white/60 animate-slide-up"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button 
                            onClick={() => setMostrarAlerta(false)} 
                            className="absolute top-5 right-5 text-gray-500 hover:text-black bg-white/40 hover:bg-white/70 backdrop-blur-md rounded-full p-2 transition-all shadow-xs"
                            aria-label="Cerrar"
                        >
                            <X size={18} />
                        </button>

                        <div className="w-20 h-20 bg-white/50 backdrop-blur-md border border-white/70 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                            <Coffee size={36} className="text-coffee-800 drop-shadow-xs" />
                        </div>

                        <h3 className="text-2xl font-bold text-coffee-950 mb-3 font-display tracking-tight">
                            Aviso de Recompensas
                        </h3>

                        <p className="text-coffee-800 text-sm leading-relaxed mb-8 px-1">
                            Lo sentimos, las recompensas solo pueden agregarse si ya tienes otros productos en tu carrito. Por favor agrega productos desde el menú primero.
                        </p>

                        <Link 
                            to="/menu"
                            className="block w-full py-4 bg-[#36221c]/90 hover:bg-black text-white font-bold text-base rounded-2xl backdrop-blur-md transition-all shadow-lg hover:shadow-xl active:scale-95"
                        >
                            Explorar el Menú
                        </Link>
                    </div>
                </div>
            )}

            {/* Toast de Éxito al Agregar Recompensa al Carrito */}
            {exitoToast && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#36221c] text-white px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md border border-white/20 flex items-center gap-3 animate-slide-up font-bold">
                    <span className="text-xl">🎁</span>
                    <span>{exitoToast}</span>
                    <Link to="/carrito" className="ml-2 bg-amber-400 hover:bg-amber-500 text-coffee-950 px-3 py-1.5 rounded-xl text-xs font-black transition-colors">
                        Ver Carrito
                    </Link>
                </div>
            )}
        </div>
    )
}
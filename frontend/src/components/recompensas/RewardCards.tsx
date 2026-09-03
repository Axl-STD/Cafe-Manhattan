import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { X, Coffee, ChevronDown, ChevronUp } from "lucide-react";
import api from "../../api/axios";

interface Recompensa {
    id: number;
    nombre: string;
    descripcion: string;
    puntos_requeridos: number;
    imagen_url?: string;
}

interface Props {
    puntosUsuario: number;
}

export default function RewardCards({ puntosUsuario }: Props) {
    const { usuario } = useAuth();
    const { items, agregarAlCarrito } = useCart();
    const [recompensas, setRecompensas] = useState<Recompensa[]>([]);
    const [mostrarAlerta, setMostrarAlerta] = useState(false);
    const [exitoToast, setExitoToast] = useState<string | null>(null);
    const [errorToast, setErrorToast] = useState<string | null>(null);
    const [expandidos, setExpandidos] = useState<{ [key: number]: boolean }>({});

    useEffect(() => {
        api.get('/recompensas')
            .then(res => setRecompensas(res.data))
            .catch(err => console.error("Error cargando recompensas", err));
    }, []);

    const toggleExpandir = (id: number) => {
        setExpandidos(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const tieneProductosNormales = items.some(i => !i.es_canje && i.cantidad > 0);

    const puntosUsadosEnCarrito = items
        .filter(i => i.es_canje)
        .reduce((sum, i) => sum + Number(i.puntos_requeridos || 0) * i.cantidad, 0);

    const puntosDisponiblesReales = Math.max(puntosUsuario - puntosUsadosEnCarrito, 0);

    const handleCanjear = (recompensa: any) => {
        const puntosReq = Number(recompensa.puntos_requeridos || 0);
        if (!usuario) {
            localStorage.setItem('manhattan_pending_reward', JSON.stringify(recompensa));
            window.location.href = '/login';
            return;
        }

        if (!tieneProductosNormales) {
            window.location.href = '/menu';
            return;
        }

        if (puntosDisponiblesReales < puntosReq) return;

        const nombreProd = recompensa.nombre_producto || recompensa.nombre || 'Producto Recompensa';
        const recId = recompensa.recompensa_id || recompensa.id;
        const prodId = recompensa.producto_id || recompensa.id;

        const agregado = agregarAlCarrito({
            id: Number(prodId),
            nombre: `${nombreProd} (Canje)`,
            precio: 0.01,
            imagen: recompensa.imagen_url || '',
            cantidad: 1,
            es_canje: true,
            recompensa_id: Number(recId),
            puntos_requeridos: puntosReq
        });

        if (agregado) {
            setExitoToast(`¡${nombreProd} agregada a tu carrito!`);
            setTimeout(() => setExitoToast(null), 3500);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recompensas.map((recompensa: any) => {
                const recId = recompensa.recompensa_id || recompensa.id;
                const desbloqueada = usuario ? puntosDisponiblesReales >= recompensa.puntos_requeridos : false;
                const nombreMostrar = recompensa.nombre_producto || recompensa.nombre || 'Recompensa';
                const esExpandido = expandidos[recId] || false;
                const tieneDescripcionLarga = recompensa.descripcion && recompensa.descripcion.length > 80;

                const cantidadEnCarrito = items
                    .filter(item => item.id === (recompensa.producto_id || recompensa.id))
                    .reduce((acc, item) => acc + item.cantidad, 0);
                const stockDisponibleReal = Math.max(Number(recompensa.stock || 0) - cantidadEnCarrito, 0);
                const estaAgotada = recompensa.agotada || stockDisponibleReal <= 0;

                return (
                    <div
                        key={recId}
                        className="bg-white/70 backdrop-blur-3xl rounded-[2.5rem] border border-white/80 p-7 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all duration-500 flex flex-col justify-between text-[#382320]"
                    >
                        <div>
                            {/* Imagen con Insignia de Puntos en Cristal */}
                            <div className="relative h-52 rounded-[1.8rem] overflow-hidden mb-5 bg-stone-100/80 border border-white/80 shadow-2xs group">
                                {recompensa.imagen_url ? (
                                    <img
                                        src={recompensa.imagen_url}
                                        alt={nombreMostrar}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-stone-100 flex items-center justify-center text-stone-400">
                                        <Coffee size={36} />
                                    </div>
                                )}
                                <div className="absolute top-3.5 right-3.5 bg-[#382320] text-white px-3.5 py-1.5 rounded-full text-xs font-black uppercase font-mono shadow-md border border-[#4e362e]">
                                    {recompensa.puntos_requeridos} PTS
                                </div>
                            </div>

                            <h3 className="text-xl font-extrabold text-[#382320] font-display tracking-tight mb-2">
                                {nombreMostrar}
                            </h3>
                            
                            {/* Descripción Compacta con Opción de Expandir */}
                            <div className="mb-6">
                                <p className={`text-stone-500 text-xs font-medium leading-relaxed transition-all ${!esExpandido ? 'line-clamp-2' : ''}`}>
                                    {recompensa.descripcion}
                                </p>
                                {tieneDescripcionLarga && (
                                    <button 
                                        onClick={() => toggleExpandir(recId)}
                                        className="text-[#8c6756] font-extrabold text-[11px] mt-1 hover:underline flex items-center gap-1 cursor-pointer focus:outline-none"
                                    >
                                        {esExpandido ? (
                                            <>Mostrar menos <ChevronUp size={12} /></>
                                        ) : (
                                            <>Leer descripción completa... <ChevronDown size={12} /></>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        <button
                            disabled={(usuario && tieneProductosNormales && !desbloqueada) || estaAgotada}
                            onClick={() => handleCanjear(recompensa)}
                            className={`w-full py-3.5 px-3 rounded-2xl transition-all font-extrabold text-[11px] sm:text-xs uppercase tracking-wider shadow-xs cursor-pointer ${
                                estaAgotada
                                    ? "bg-stone-100 text-stone-500 cursor-not-allowed border border-stone-200"
                                    : (usuario && tieneProductosNormales && !desbloqueada)
                                        ? "bg-white/60 text-stone-400 cursor-not-allowed border border-white/80"
                                        : "bg-[#382320] hover:bg-[#4e362e] text-white shadow-md active:scale-95 border border-[#4e362e]"
                            }`}
                        >
                            {estaAgotada
                                ? "NO DISPONIBLE"
                                : !usuario 
                                    ? "INICIA SESIÓN PARA CANJEAR"
                                    : !tieneProductosNormales
                                        ? "AGREGA PRODUCTOS AL CARRITO"
                                        : desbloqueada
                                            ? "CANJEAR RECOMPENSA"
                                            : "SIGUE COMPRANDO PARA ACUMULAR PUNTOS"}
                        </button>
                    </div>
                );
            })}

            {/* Modal emergente Estilo Apple Glassmorphism de Carrito Vacío */}
            {mostrarAlerta && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xl animate-fade-in overflow-y-auto"
                    onClick={() => setMostrarAlerta(false)}
                >
                    <div 
                        className="bg-white/80 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-2xl relative text-center border border-white/90 animate-slide-up my-auto text-[#382320]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button 
                            onClick={() => setMostrarAlerta(false)} 
                            className="absolute top-5 right-5 text-stone-500 hover:text-[#382320] bg-stone-100 hover:bg-stone-200 rounded-full p-2 transition-all cursor-pointer shadow-xs"
                            aria-label="Cerrar"
                        >
                            <X size={18} />
                        </button>

                        <div className="w-16 h-16 bg-[#382320] text-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg border border-[#4e362e]">
                            <Coffee size={32} />
                        </div>

                        <h3 className="text-2xl font-extrabold text-[#382320] mb-2 font-display tracking-tight">
                            Selección de Recompensas
                        </h3>

                        <p className="text-stone-500 text-xs font-medium leading-relaxed mb-6">
                            Las recompensas exclusivas por puntos se agregan a un pedido activo. Agrega al menos un producto desde el menú a tu carrito para disfrutar este beneficio.
                        </p>

                        <Link 
                            to="/menu"
                            className="block w-full py-4 bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all shadow-md active:scale-95 text-center border border-[#4e362e]"
                        >
                            Explorar el Menú
                        </Link>
                    </div>
                </div>
            )}

            {/* Toast de Éxito al Agregar Recompensa */}
            {exitoToast && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#382320] text-white px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md border border-[#4e362e] flex items-center gap-3 animate-slide-up font-extrabold text-sm">
                    <span>{exitoToast}</span>
                    <Link to="/carrito" className="ml-2 bg-white text-[#382320] px-3 py-1.5 rounded-xl text-xs font-black hover:bg-stone-100 transition-colors uppercase">
                        Ver Carrito
                    </Link>
                </div>
            )}

            {/* Toast de Error si no hay productos normales */}
            {errorToast && (
                <div className="fixed bottom-6 right-6 z-50 bg-red-900/90 text-white px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md border border-red-700 flex items-center gap-3 animate-slide-up font-extrabold text-sm max-w-md">
                    <span>{errorToast}</span>
                    <Link to="/menu" className="ml-2 bg-white text-red-900 px-3 py-1.5 rounded-xl text-xs font-black hover:bg-stone-100 transition-colors uppercase whitespace-nowrap">
                        Ir al Menú
                    </Link>
                </div>
            )}
        </div>
    );
}
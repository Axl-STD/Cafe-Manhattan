import { useState } from "react";
import { ShoppingBag, X, Coffee, Eye, MapPin, Calendar, CreditCard, RotateCcw, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import api from "../../api/axios";
import { formatFechaGT } from "../../utils/date";

interface Pedido {
    id: number;
    producto: string;
    fecha: string;
    total: number;
    estado: string;
}

interface Props {
    pedidos: Pedido[];
}

export default function ProfileActivity({ pedidos }: Props) {
    const navigate = useNavigate();
    const { limpiarCarrito, agregarAlCarrito } = useCart();
    const [modalAbierto, setModalAbierto] = useState(false);
    const [pedidoDetalle, setPedidoDetalle] = useState<any | null>(null);
    const [cargando, setCargando] = useState(false);
    const [reordenando, setReordenando] = useState(false);
    const [mensajeToast, setMensajeToast] = useState('');

    const pedidosEnProceso = pedidos.filter(p => p.estado !== 'Entregado' && p.estado !== 'Cancelado');
    const pedidosCompletados = pedidos.filter(p => p.estado === 'Entregado' || p.estado === 'Cancelado');

    // Auto-seleccionar la pestaña que tenga pedidos activos para no ocultarle nunca nada al usuario
    const [tabActiva, setTabActiva] = useState<'En proceso' | 'Completado'>(
        pedidosEnProceso.length > 0 ? 'En proceso' : 'Completado'
    );

    const abrirDetalle = async (id: number) => {
        try {
            setCargando(true);
            setModalAbierto(true);
            const res = await api.get(`/pedidos/${id}`);
            setPedidoDetalle(res.data);
        } catch (err) {
            console.error("Error al obtener detalle del pedido:", err);
        } finally {
            setCargando(false);
        }
    };

    const volverAPedir = async (pedidoId: number) => {
        try {
            setReordenando(true);
            const res = await api.get(`/pedidos/${pedidoId}/reorder`);
            const rawItems = res.data.items || res.data.items_disponibles || [];
            const itemsValidos = rawItems.filter((item: any) => item.disponible !== false && (item.cantidad_sugerida > 0 || item.cantidad > 0));
            
            if (!itemsValidos || itemsValidos.length === 0) {
                setMensajeToast('Ninguno de los productos comprados de este pedido tiene stock disponible actualmente.');
                setTimeout(() => setMensajeToast(''), 4000);
                return;
            }
            limpiarCarrito();
            itemsValidos.forEach((item: any) => {
                agregarAlCarrito({
                    id: item.producto_id,
                    nombre: item.nombre,
                    precio: Number(item.precio_actual ?? item.precio ?? 0),
                    imagen: item.imagen_url || '',
                    cantidad: item.cantidad_sugerida || item.cantidad || 1,
                    stock: item.stock ?? 999
                });
            });
            setModalAbierto(false);
            navigate('/carrito');
        } catch (err) {
            console.error("Error al reordenar pedido:", err);
            setMensajeToast('Ocurrió un inconveniente al reordenar el pedido.');
            setTimeout(() => setMensajeToast(''), 4000);
        } finally {
            setReordenando(false);
        }
    };

    const pedidosFiltrados = tabActiva === 'En proceso' ? pedidosEnProceso : pedidosCompletados;

    return (
        <div className="mt-8 bg-white rounded-[2.5rem] border border-slate-100 p-8 sm:p-10 shadow-sm text-[#382320] animate-fade-in">
            {/* Pestañas Calcadas: En proceso | Completado */}
            <div className="flex border-b border-stone-100 mb-8">
                <button 
                    onClick={() => setTabActiva('En proceso')}
                    className={`flex-1 py-4 text-center font-display font-extrabold text-lg sm:text-xl transition-all relative cursor-pointer ${
                        tabActiva === 'En proceso' ? 'text-[#382320]' : 'text-stone-400 hover:text-[#382320]'
                    }`}
                >
                    En proceso ({pedidosEnProceso.length})
                    {tabActiva === 'En proceso' && (
                        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#4e362e] rounded-full"></div>
                    )}
                </button>
                <button 
                    onClick={() => setTabActiva('Completado')}
                    className={`flex-1 py-4 text-center font-display font-extrabold text-lg sm:text-xl transition-all relative cursor-pointer ${
                        tabActiva === 'Completado' ? 'text-[#382320]' : 'text-stone-400 hover:text-[#382320]'
                    }`}
                >
                    Completado ({pedidosCompletados.length})
                    {tabActiva === 'Completado' && (
                        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#4e362e] rounded-full"></div>
                    )}
                </button>
            </div>

            {pedidosFiltrados.length === 0 ? (
                <div className="text-center py-16">
                    <ShoppingBag size={64} className="mx-auto text-stone-300 mb-4" />
                    <h3 className="text-xl font-extrabold text-[#382320] font-display">
                        {tabActiva === 'En proceso' ? 'No tienes pedidos en proceso' : 'No tienes pedidos completados'}
                    </h3>
                    <p className="text-stone-500 text-sm font-medium mt-1">
                        Tus órdenes de consumo y facturas aparecerán registradas aquí.
                    </p>
                </div>
            ) : (
                <div className="divide-y divide-stone-100">
                    {pedidosFiltrados.map((pedido) => (
                        <div
                            key={pedido.id}
                            onClick={() => abrirDetalle(pedido.id)}
                            className="py-5 flex justify-between items-start cursor-pointer hover:bg-stone-50 px-4 rounded-xl transition-all group"
                        >
                            <div>
                                <h3 className="text-[#382320] text-lg font-extrabold group-hover:text-[#8c6756] transition-colors">
                                    Pedido #{pedido.id}
                                </h3>
                                <p className="text-stone-700 text-sm mt-1 font-medium">
                                    {pedido.total === 0 ? '1 artículo por Q0.00 (Recompensa)' : `1 artículo por Q${pedido.total.toFixed(2)}`}
                                </p>
                                <p className="text-stone-500 text-xs mt-2 font-medium">
                                    Entregado el {pedido.fecha}
                                </p>
                            </div>

                            <div className="text-right flex flex-col items-end gap-2">
                                <span className={`inline-block text-xs font-bold px-3.5 py-1 rounded-full ${
                                    pedido.estado === 'Entregado' ? 'bg-green-700 text-white shadow-2xs' :
                                    pedido.estado === 'En camino' ? 'bg-blue-600 text-white shadow-2xs' :
                                    'bg-amber-600 text-white shadow-2xs'
                                }`}>
                                    {pedido.estado}
                                </span>
                                <span className="text-stone-500 text-xs font-mono">
                                    No. de referencia: {pedido.id * 482910}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Emergente Estilo Apple Glassmorphism para Detalle de Pedido */}
            {modalAbierto && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-lg animate-fade-in overflow-y-auto"
                    onClick={() => setModalAbierto(false)}
                >
                    <div 
                        className="bg-white/85 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-10 max-w-lg w-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] relative border border-white/60 animate-slide-up text-coffee-950 max-h-[90vh] overflow-y-auto my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button 
                            onClick={() => setModalAbierto(false)} 
                            className="absolute top-6 right-6 text-gray-500 hover:text-black bg-white/50 hover:bg-white backdrop-blur-md rounded-full p-2 transition-all shadow-xs"
                            aria-label="Cerrar"
                        >
                            <X size={20} />
                        </button>

                        {cargando ? (
                            <div className="text-center py-16">
                                <div className="animate-spin w-10 h-10 border-4 border-coffee-900 border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-coffee-700 font-medium">Cargando productos de tu compra...</p>
                            </div>
                        ) : pedidoDetalle ? (
                            <div>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 bg-coffee-900 text-white rounded-2xl flex items-center justify-center shadow-md">
                                        <Coffee size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold font-display tracking-tight text-coffee-950">
                                            Detalle del Pedido #{pedidoDetalle.id}
                                        </h3>
                                        <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full mt-1 ${
                                            pedidoDetalle.estado === 'Entregado' ? 'bg-green-100 text-green-800' :
                                            pedidoDetalle.estado === 'En camino' ? 'bg-blue-100 text-blue-800' :
                                            'bg-amber-100 text-amber-800'
                                        }`}>
                                            {pedidoDetalle.estado}
                                        </span>
                                    </div>
                                </div>

                                {/* Información general */}
                                <div className="bg-white/60 rounded-2xl p-4 mb-6 space-y-2 border border-white/80 text-sm">
                                    <div className="flex items-center gap-2 text-coffee-800">
                                        <Calendar size={16} className="text-coffee-600" />
                                        <span>Fecha: {formatFechaGT(pedidoDetalle.created_at)}</span>
                                    </div>
                                    {pedidoDetalle.direccion && (
                                        <div className="flex items-center gap-2 text-coffee-800">
                                            <MapPin size={16} className="text-coffee-600" />
                                            <span>Entrega: {pedidoDetalle.direccion}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2 text-coffee-800">
                                        <CreditCard size={16} className="text-coffee-600" />
                                        <span>Pago: {pedidoDetalle.metodo_pago === 'tarjeta' ? 'Tarjeta de Crédito / Débito' : 'Efectivo'}</span>
                                    </div>
                                </div>

                                {/* Lista de Productos Comprados */}
                                <h4 className="font-bold text-coffee-900 text-lg mb-3">Productos Adquiridos:</h4>
                                <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-1">
                                    {pedidoDetalle.detalle && pedidoDetalle.detalle.map((item: any, idx: number) => (
                                        <div key={idx} className="bg-white/70 rounded-xl p-3.5 flex justify-between items-center border border-white/90 shadow-2xs">
                                            <div className="flex items-center gap-3">
                                                {item.imagen_url ? (
                                                    <img src={item.imagen_url} alt={item.nombre} className="w-12 h-12 rounded-lg object-cover" />
                                                ) : (
                                                    <div className="w-12 h-12 bg-coffee-100 rounded-lg flex items-center justify-center text-coffee-800">
                                                        <Coffee size={20} />
                                                    </div>
                                                )}
                                                <div>
                                                    <h5 className="font-bold text-coffee-950 text-base leading-snug">
                                                        {item.nombre}
                                                    </h5>
                                                    <div className="flex items-center gap-2 text-xs text-coffee-700 mt-0.5">
                                                        <span>Cantidad: <strong>{item.cantidad}</strong></span>
                                                        <span>•</span>
                                                        <span>P/U: Q{parseFloat(item.precio_unitario).toFixed(2)}</span>
                                                        {item.es_canje && (
                                                            <span className="bg-[#382320] text-white text-[10px] font-black px-2 py-0.5 rounded-full border border-[#4e362e] uppercase">
                                                                RECOMPENSA
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="font-extrabold text-coffee-950 text-base">
                                                Q{(parseFloat(item.precio_unitario) * item.cantidad).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Totales */}
                                <div className="border-t border-coffee-200/60 pt-4 space-y-1.5 text-sm">
                                    <div className="flex justify-between text-coffee-800">
                                        <span>Subtotal</span>
                                        <span>Q{parseFloat(pedidoDetalle.subtotal || 0).toFixed(2)}</span>
                                    </div>
                                    {parseFloat(pedidoDetalle.descuento || 0) > 0 && (
                                        <div className="flex justify-between text-green-700 font-medium">
                                            <span>Descuento Aplicado</span>
                                            <span>-Q{parseFloat(pedidoDetalle.descuento).toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-lg font-black text-coffee-950 pt-2 border-t border-coffee-200">
                                        <span>Total Pagado</span>
                                        <span className="text-xl text-coffee-900">Q{parseFloat(pedidoDetalle.total || 0).toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="mt-6 flex gap-3">
                                    <button 
                                        type="button"
                                        onClick={() => volverAPedir(pedidoDetalle.id)}
                                        disabled={reordenando}
                                        className="flex-1 py-3.5 bg-[#8c6756] hover:bg-[#6b4f41] text-white font-bold text-sm sm:text-base rounded-2xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                                    >
                                        {reordenando ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
                                        Volver a Pedir
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setModalAbierto(false)}
                                        className="flex-1 py-3.5 bg-[#36221c] hover:bg-black text-white font-bold text-sm sm:text-base rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer"
                                    >
                                        Cerrar Detalle
                                    </button>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            )}

            {/* Toast de mensaje */}
            {mensajeToast && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] bg-[#382320] border border-[#4e362e] text-white px-6 py-3 rounded-2xl shadow-xl font-bold text-xs animate-slide-up max-w-sm text-center">
                    {mensajeToast}
                </div>
            )}
        </div>
    );
}
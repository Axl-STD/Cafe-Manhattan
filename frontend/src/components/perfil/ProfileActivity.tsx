import { useState } from "react";
import { ShoppingBag, X, Coffee, Eye, MapPin, Calendar, CreditCard } from "lucide-react";
import api from "../../api/axios";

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
    const [modalAbierto, setModalAbierto] = useState(false);
    const [pedidoDetalle, setPedidoDetalle] = useState<any | null>(null);
    const [cargando, setCargando] = useState(false);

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

    return (
        <div className="mt-10 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10">
            <h2 className="text-3xl font-display font-bold text-white mb-10">
                Actividad Reciente
            </h2>

            {pedidos.length === 0 ? (
                <div className="text-center py-16">
                    <ShoppingBag size={70} className="mx-auto text-white/40" />
                    <h3 className="text-2xl font-semibold text-white mt-8">
                        Todavía no has realizado pedidos
                    </h3>
                    <p className="text-white/70 mt-4">
                        Cuando realices tu primera compra aparecerá aquí.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {pedidos.map((pedido) => (
                        <div
                            key={pedido.id}
                            onClick={() => abrirDetalle(pedido.id)}
                            className="bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl p-6 flex justify-between items-center cursor-pointer transition-all duration-300 hover:scale-[1.01] border border-white/10 shadow-sm group"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white/15 rounded-xl flex items-center justify-center text-white group-hover:bg-amber-500/20 group-hover:text-amber-300 transition-colors">
                                    <Coffee size={24} />
                                </div>
                                <div>
                                    <h3 className="text-white text-xl font-semibold flex items-center gap-2">
                                        {pedido.producto}
                                        <span className="text-xs bg-white/20 text-white/90 px-2.5 py-0.5 rounded-full font-normal group-hover:bg-white/30 transition-colors">
                                            Ver detalle
                                        </span>
                                    </h3>
                                    <p className="text-white/60 mt-1 text-sm">
                                        {pedido.fecha}
                                    </p>
                                </div>
                            </div>

                            <div className="text-right flex items-center gap-4">
                                <div>
                                    <h3 className="text-white font-bold text-lg">
                                        Q {pedido.total.toFixed(2)}
                                    </h3>
                                    <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mt-1 ${
                                        pedido.estado === 'Entregado' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
                                        pedido.estado === 'En camino' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                                        'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    }`}>
                                        {pedido.estado}
                                    </span>
                                </div>
                                <Eye size={20} className="text-white/40 group-hover:text-white transition-colors" />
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
                                        <span>Fecha: {new Date(pedidoDetalle.created_at).toLocaleDateString('es-GT', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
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
                                                            <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-300">
                                                                🎁 CANJE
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

                                <button 
                                    onClick={() => setModalAbierto(false)}
                                    className="w-full mt-6 py-3.5 bg-[#36221c] hover:bg-black text-white font-bold text-base rounded-2xl backdrop-blur-md transition-all shadow-md active:scale-95"
                                >
                                    Cerrar Detalle
                                </button>
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
}
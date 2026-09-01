import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Clock, ChevronRight, ShoppingBag, CheckCircle, X, MapPin, CreditCard, Calendar, Coffee, RotateCcw, AlertTriangle, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';

export default function MisPedidos() {
    const navigate = useNavigate();
    const { limpiarCarrito, agregarAlCarrito } = useCart();
    const [pedidos, setPedidos] = useState<any[]>(() => {
        try {
            const cached = localStorage.getItem('manhattan_mis_pedidos');
            return cached ? JSON.parse(cached) : [];
        } catch {
            return [];
        }
    });
    const [cargando, setCargando] = useState<boolean>(() => {
        try {
            const cached = localStorage.getItem('manhattan_mis_pedidos');
            return !cached; // Si hay caché, no mostramos el spinner inicialmente
        } catch {
            return true;
        }
    });
    const [modalAbierto, setModalAbierto] = useState(false);
    const [pedidoDetalle, setPedidoDetalle] = useState<any | null>(null);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    // Tarea 2A: estados de reorder
    const [reordenando, setReordenando] = useState(false);
    // Tarea 2E.3: estados de cancelación
    const [cancelando, setCancelando] = useState(false);
    const [modalCancelar, setModalCancelar] = useState<number | null>(null); // id del pedido a cancelar
    const [mensajeExito, setMensajeExito] = useState('');

    const cargarPedidos = async (mostrarSpinner = false) => {
        try {
            if (mostrarSpinner) setCargando(true);
            const res = await api.get('/pedidos');
            const data = res.data || [];
            setPedidos(data);
            try {
                localStorage.setItem('manhattan_mis_pedidos', JSON.stringify(data));
            } catch (e) {
                console.error("Error guardando caché de pedidos:", e);
            }
        } catch (err) {
            console.error("Error al cargar mis pedidos:", err);
        } finally {
            if (mostrarSpinner) setCargando(false);
        }
    };

    useEffect(() => {
        // Carga inicial: solo muestra el spinner si no hay caché
        const tieneCache = !!localStorage.getItem('manhattan_mis_pedidos');
        cargarPedidos(!tieneCache);

        // Actualizar periódicamente sin mostrar el spinner
        const interval = setInterval(() => cargarPedidos(false), 8000);
        return () => clearInterval(interval);
    }, []);

    const abrirDetalle = async (id: number) => {
        try {
            setCargandoDetalle(true);
            setModalAbierto(true);
            const res = await api.get(`/pedidos/${id}`);
            setPedidoDetalle(res.data);
        } catch (err) {
            console.error("Error al cargar detalle del pedido:", err);
        } finally {
            setCargandoDetalle(false);
        }
    };

    // Tarea 2A: Volver a Pedir — llama al endpoint reorder y llena el carrito
    const volverAPedir = async (pedidoId: number) => {
        try {
            setReordenando(true);
            const res = await api.post(`/pedidos/${pedidoId}/reorder`);
            const { items_disponibles, items_sin_stock } = res.data;
            if (!items_disponibles || items_disponibles.length === 0) {
                setMensajeExito('⚠️ Ninguno de los productos de este pedido tiene stock disponible.');
                setTimeout(() => setMensajeExito(''), 4000);
                return;
            }
            limpiarCarrito();
            items_disponibles.forEach((item: any) => {
                agregarAlCarrito({
                    id: item.producto_id,
                    nombre: item.nombre,
                    precio: Number(item.precio),
                    imagen: item.imagen_url || '',
                    cantidad: item.cantidad,
                    stock: item.stock ?? 999
                });
            });
            setModalAbierto(false);
            if (items_sin_stock && items_sin_stock.length > 0) {
                setMensajeExito(`Se agregaron ${items_disponibles.length} productos al carrito. Agotados: ${items_sin_stock.map((i: any) => i.nombre).join(', ')}`);
            } else {
                setMensajeExito(`¡${items_disponibles.length} productos agregados al carrito!`);
            }
            setTimeout(() => {
                setMensajeExito('');
                navigate('/carrito');
            }, 1200);
        } catch (err: any) {
            console.error("Error al repetir pedido:", err);
            setMensajeExito(err.response?.data?.error || 'No se pudo repetir el pedido.');
            setTimeout(() => setMensajeExito(''), 4000);
        } finally {
            setReordenando(false);
        }
    };

    // Tarea 2E.3: verificar si el pedido puede cancelarse (menos de 5 min)
    const puedeCancel = (fechaCreacion: string): boolean => {
        if (!fechaCreacion) return false;
        const diff = Date.now() - new Date(fechaCreacion).getTime();
        return diff < 5 * 60 * 1000; // 5 minutos en ms
    };

    // Tarea 2E.3: Cancelar pedido del cliente
    const cancelarPedido = async (pedidoId: number) => {
        try {
            setCancelando(true);
            await api.post(`/pedidos/${pedidoId}/cancel`);
            setModalCancelar(null);
            setModalAbierto(false);
            setMensajeExito('Pedido cancelado. Si pagaste con tarjeta, el monto fue reembolsado en puntos.');
            cargarPedidos(false);
            setTimeout(() => setMensajeExito(''), 5000);
        } catch (err: any) {
            const msg = err.response?.data?.error || 'No se pudo cancelar el pedido.';
            setMensajeExito(`⚠️ ${msg}`);
            setTimeout(() => setMensajeExito(''), 4000);
        } finally {
            setCancelando(false);
        }
    };

    const pedidosEnProceso = pedidos.filter(p => p.estado !== 'Entregado' && p.estado !== 'Cancelado');
    const pedidosCompletados = pedidos.filter(p => p.estado === 'Entregado' || p.estado === 'Cancelado');

    const formatearFecha = (fechaStr: string) => {
        try {
            if (!fechaStr) return '';
            const f = new Date(fechaStr);
            return new Intl.DateTimeFormat('es-GT', { 
                timeZone: 'America/Guatemala',
                day: '2-digit', 
                month: 'short', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }).format(f);
        } catch {
            return fechaStr;
        }
    };

    return (
        <div className="flex-grow py-12 px-4 sm:px-6 lg:px-8 text-[#382320] min-h-[85vh] animate-fade-in">
            <div className="max-w-4xl mx-auto">
                
                {/* Encabezado Principal Calcado de media_1787287692654.png */}
                <div className="text-center mb-10">
                    <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-[#382320] mb-3 tracking-tight">
                        Mis Pedidos
                    </h1>
                    <p className="text-stone-500 text-base font-medium">
                        Revisa el estado de tus compras y tu historial.
                    </p>
                </div>

                {cargando ? (
                    <div className="text-center py-20">
                        <div className="w-12 h-12 border-4 border-[#8c6756] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-stone-500 font-bold text-sm">Cargando tus compras...</p>
                    </div>
                ) : (
                    <div className="space-y-10">
                        
                        {/* SECCIÓN 1: Pedidos en Proceso */}
                        <div>
                            <div className="flex items-center gap-2 mb-6 text-[#382320]">
                                <Truck size={22} className="text-[#8c6756]" />
                                <h2 className="text-lg font-extrabold font-display tracking-tight text-[#382320]">
                                    Pedidos en Proceso
                                </h2>
                            </div>

                            {pedidosEnProceso.length === 0 ? (
                                <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 text-center shadow-sm">
                                    <ShoppingBag size={48} className="mx-auto text-stone-300 mb-3" />
                                    <h3 className="text-base font-extrabold text-[#382320] font-display">
                                        No tienes pedidos en proceso actualmente
                                    </h3>
                                    <p className="text-stone-500 text-xs font-medium mt-1">
                                        Tus órdenes de consumo recién solicitadas aparecerán aquí.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {pedidosEnProceso.map((pedido) => (
                                        <div
                                            key={pedido.id}
                                            onClick={() => abrirDetalle(pedido.id)}
                                            className="bg-white rounded-[2.5rem] border border-slate-100 p-6 sm:p-8 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-4 group"
                                        >
                                            <div className="flex items-center gap-5">
                                                {/* Icono de Reloj en Círculo Suave Calcado */}
                                                <div className="w-14 h-14 rounded-full bg-stone-100 border border-stone-200/80 flex items-center justify-center text-[#8c6756] flex-shrink-0">
                                                    <Clock size={24} />
                                                </div>
                                                <div>
                                                    <span className="text-[11px] font-extrabold text-stone-400 uppercase tracking-widest block">
                                                        ORDEN #{pedido.id}
                                                    </span>
                                                    <h3 className="text-xl font-extrabold text-[#382320] font-display mt-0.5">
                                                        {pedido.estado}
                                                    </h3>
                                                    <p className="text-stone-500 text-xs font-medium mt-1">
                                                        {formatearFecha(pedido.fecha || pedido.created_at)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4 text-right">
                                                <div>
                                                    <span className="text-[11px] font-extrabold text-stone-400 uppercase tracking-widest block">
                                                        TOTAL
                                                    </span>
                                                    <span className="text-2xl font-black text-[#382320] font-mono">
                                                        Q{Number(pedido.total || 0).toFixed(2)}
                                                    </span>
                                                </div>
                                                <ChevronRight size={22} className="text-stone-400 group-hover:text-[#382320] group-hover:translate-x-1 transition-all" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* SECCIÓN 2: Historial de Pedidos Completados */}
                        <div>
                            <div className="flex items-center gap-2 mb-6 text-[#382320]">
                                <CheckCircle size={22} className="text-[#8c6756]" />
                                <h2 className="text-lg font-extrabold font-display tracking-tight text-[#382320]">
                                    Historial de Compras
                                </h2>
                            </div>

                            {pedidosCompletados.length === 0 ? (
                                <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 text-center shadow-sm">
                                    <ShoppingBag size={48} className="mx-auto text-stone-300 mb-3" />
                                    <h3 className="text-base font-extrabold text-[#382320] font-display">
                                        Aún no tienes pedidos completados en tu historial
                                    </h3>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {pedidosCompletados.map((pedido) => (
                                        <div
                                            key={pedido.id}
                                            className="bg-white/80 rounded-[2.5rem] border border-slate-100 p-6 sm:p-8 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                                        >
                                            <div 
                                                onClick={() => abrirDetalle(pedido.id)}
                                                className="flex items-center gap-5 flex-grow cursor-pointer"
                                            >
                                                <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 flex-shrink-0">
                                                    <CheckCircle size={24} />
                                                </div>
                                                <div>
                                                    <span className="text-[11px] font-extrabold text-stone-400 uppercase tracking-widest block">
                                                        ORDEN #{pedido.id}
                                                    </span>
                                                    <h3 className="text-xl font-extrabold text-[#382320] font-display mt-0.5">
                                                        {pedido.estado}
                                                    </h3>
                                                    <p className="text-stone-500 text-xs font-medium mt-1">
                                                        {formatearFecha(pedido.fecha || pedido.created_at)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4 text-right w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-stone-100">
                                                <div className="text-left sm:text-right">
                                                    <span className="text-[11px] font-extrabold text-stone-400 uppercase tracking-widest block">
                                                        TOTAL
                                                    </span>
                                                    <span className="text-xl font-black text-[#382320] font-mono">
                                                        Q{Number(pedido.total || 0).toFixed(2)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            volverAPedir(pedido.id);
                                                        }}
                                                        disabled={reordenando}
                                                        className="px-4 py-2 bg-[#8c6756] hover:bg-[#6b4f41] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-60"
                                                    >
                                                        <RotateCcw size={14} /> Volver a Pedir
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => abrirDetalle(pedido.id)}
                                                        className="p-2 text-stone-400 hover:text-[#382320] transition-colors cursor-pointer"
                                                        title="Ver Detalle"
                                                    >
                                                        <ChevronRight size={22} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </div>
                )}
            </div>

            {/* Modal de Detalle de Pedido */}
            {modalAbierto && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-lg animate-fade-in overflow-y-auto"
                    onClick={() => setModalAbierto(false)}
                >
                    <div 
                        className="bg-white rounded-[2.5rem] p-8 sm:p-10 max-w-lg w-full shadow-2xl relative border border-slate-100 animate-slide-up text-[#382320] max-h-[90vh] overflow-y-auto my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button 
                            onClick={() => setModalAbierto(false)} 
                            className="absolute top-6 right-6 text-stone-500 hover:text-[#382320] bg-stone-100 hover:bg-stone-200 rounded-full p-2 transition-all cursor-pointer shadow-xs"
                            aria-label="Cerrar"
                        >
                            <X size={20} />
                        </button>

                        {cargandoDetalle ? (
                            <div className="text-center py-16">
                                <div className="animate-spin w-10 h-10 border-4 border-[#382320] border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-stone-500 font-bold text-sm">Cargando productos de tu compra...</p>
                            </div>
                        ) : pedidoDetalle ? (
                            <div>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 bg-[#382320] text-white rounded-2xl flex items-center justify-center shadow-md">
                                        <Coffee size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-extrabold font-display tracking-tight text-[#382320]">
                                            Detalle de Orden #{pedidoDetalle.id}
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
                                <div className="bg-stone-50 rounded-2xl p-4 mb-6 space-y-2 border border-stone-200/70 text-xs font-medium text-stone-700">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={16} className="text-[#8c6756]" />
                                        <span>Fecha: {formatearFecha(pedidoDetalle.created_at)}</span>
                                    </div>
                                    {pedidoDetalle.direccion && (
                                        <div className="flex items-center gap-2">
                                            <MapPin size={16} className="text-[#8c6756]" />
                                            <span>Entrega: {pedidoDetalle.direccion}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <CreditCard size={16} className="text-[#8c6756]" />
                                        <span>Pago: {pedidoDetalle.metodo_pago === 'tarjeta' ? 'Tarjeta de Crédito / Débito' : 'Efectivo contra entrega'}</span>
                                    </div>
                                </div>

                                {/* Lista de Productos Comprados */}
                                <h4 className="font-extrabold text-[#382320] text-base mb-3 font-display">Productos Adquiridos:</h4>
                                <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-1">
                                    {pedidoDetalle.detalle && pedidoDetalle.detalle.map((item: any, idx: number) => (
                                        <div key={idx} className="bg-white border border-stone-200/80 rounded-xl p-3.5 flex justify-between items-center shadow-2xs">
                                            <div className="flex items-center gap-3">
                                                {item.imagen_url ? (
                                                    <img src={item.imagen_url} alt={item.nombre} className="w-12 h-12 rounded-lg object-cover" />
                                                ) : (
                                                    <div className="w-12 h-12 bg-stone-100 rounded-lg flex items-center justify-center text-[#8c6756]">
                                                        <Coffee size={20} />
                                                    </div>
                                                )}
                                                <div>
                                                    <h5 className="font-bold text-[#382320] text-sm leading-snug">
                                                        {item.nombre}
                                                    </h5>
                                                    <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
                                                        <span>Cantidad: <strong>{item.cantidad}</strong></span>
                                                        <span>•</span>
                                                        <span>P/U: Q{Number(item.precio_unitario || 0).toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="font-extrabold text-[#382320] text-base font-mono">
                                                Q{(Number(item.precio_unitario || 0) * item.cantidad).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Totales */}
                                <div className="border-t border-stone-200 pt-4 space-y-1.5 text-sm">
                                    <div className="flex justify-between text-stone-600 font-medium">
                                        <span>Subtotal</span>
                                        <span className="font-bold text-[#382320]">Q{Number(pedidoDetalle.subtotal || 0).toFixed(2)}</span>
                                    </div>
                                    {Number(pedidoDetalle.descuento || 0) > 0 && (
                                        <div className="flex justify-between text-green-700 font-bold">
                                            <span>Descuento Aplicado</span>
                                            <span>-Q{Number(pedidoDetalle.descuento || 0).toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-xl font-black text-[#382320] pt-2 border-t border-stone-200 font-display">
                                        <span>Total Pagado</span>
                                        <span className="text-2xl font-black text-[#382320] font-mono">Q{Number(pedidoDetalle.total || 0).toFixed(2)}</span>
                                    </div>
                                </div>

                                {/* Tarea 2E.3: botón Cancelar Pedido (estilo integrado Manhattan) */}
                                {puedeCancel(pedidoDetalle.created_at) && pedidoDetalle.estado !== 'Entregado' && pedidoDetalle.estado !== 'Cancelado' && (
                                    <div className="mt-4 p-4 bg-stone-50 border border-stone-200 rounded-2xl">
                                        <p className="text-xs text-stone-600 font-medium mb-3 flex items-center gap-1.5">
                                            <AlertTriangle size={14} className="text-[#8c6756]" /> Si tu pago fue realizado con tarjeta, el reembolso se procesará automáticamente en puntos.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setModalCancelar(pedidoDetalle.id)}
                                            className="w-full py-2.5 bg-white hover:bg-red-50 text-stone-700 hover:text-red-700 font-extrabold text-xs rounded-xl border border-stone-200 hover:border-red-200 transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-2"
                                        >
                                            <X size={14} className="text-red-500" /> Cancelar este Pedido
                                        </button>
                                    </div>
                                )}

                                {/* Botones de acción del modal */}
                                <div className="mt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => volverAPedir(pedidoDetalle.id)}
                                        disabled={reordenando}
                                        className="flex-1 py-3.5 bg-[#8c6756] hover:bg-[#6b4f41] text-white font-bold text-sm rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70"
                                    >
                                        {reordenando ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
                                        Volver a Pedir
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setModalAbierto(false)}
                                        className="flex-1 py-3.5 bg-[#382320] hover:bg-[#4e362e] text-white font-bold text-sm rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer uppercase tracking-wider text-xs"
                                    >
                                        Cerrar
                                    </button>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            )}

            {/* Modal de confirmación de cancelación */}
            {modalCancelar && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-lg animate-fade-in"
                    onClick={() => setModalCancelar(null)}
                >
                    <div
                        className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl text-center animate-slide-up text-[#382320]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={32} className="text-red-600" />
                        </div>
                        <h3 className="text-xl font-extrabold text-[#382320] mb-3 font-display">¿Cancelar pedido?</h3>
                        <p className="text-stone-600 text-sm mb-2 font-medium">
                            Esta acción no se puede deshacer.
                        </p>
                        <p className="text-amber-700 text-xs font-bold bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
                            ⚠️ Si tu pago fue realizado con tarjeta, el monto se te reembolsará en forma de puntos Manhattan.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setModalCancelar(null)}
                                className="flex-1 py-3 border border-stone-200 text-stone-600 font-bold text-sm rounded-2xl hover:bg-stone-50 transition-all cursor-pointer"
                            >
                                No, mantener
                            </button>
                            <button
                                onClick={() => cancelarPedido(modalCancelar)}
                                disabled={cancelando}
                                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-2xl transition-all active:scale-95 cursor-pointer disabled:opacity-70"
                            >
                                {cancelando ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Sí, cancelar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast de éxito */}
            {mensajeExito && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] bg-[#382320] border border-[#4e362e] text-white px-6 py-3 rounded-2xl shadow-xl font-bold text-xs animate-slide-up max-w-sm text-center">
                    ✅ {mensajeExito}
                </div>
            )}
        </div>
    );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, X, AlertTriangle, Coffee, Clock, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';

export default function Carrito() {
  const { 
    items, 
    actualizarCantidad, 
    removerDelCarrito, 
    subtotal, 
    descuentoPromocion, 
    promocionAplicada, 
    aplicarPromocion,
    removerPromocion, 
    total 
  } = useCart();

  const [productosStock, setProductosStock] = useState<Record<number, number>>({});
  const [modalStockInfo, setModalStockInfo] = useState<{ nombre: string; stock: number } | null>(null);
  
  // Requisito 12: Temporizador de reserva temporal (ej. 15 minutos)
  const [tiempoRestante, setTiempoRestante] = useState<number>(15 * 60);

  // Requisito 13: Manejo de Cupones/Promociones
  const [codigoCupon, setCodigoCupon] = useState('');
  const [mensajeCupon, setMensajeCupon] = useState<{ texto: string; esError: boolean } | null>(null);

  useEffect(() => {
    // Carga de Stock
    api.get('/productos')
      .then(res => {
        const stockMap: Record<number, number> = {};
        res.data.forEach((p: any) => {
          stockMap[p.id] = Number(p.stock ?? 0);
        });
        setProductosStock(stockMap);
      })
      .catch(err => console.error("Error verificando stock en carrito:", err));
  }, []);

  // Contador de Reserva (Requisito 12)
  useEffect(() => {
    if (items.length === 0) return;
    const interval = setInterval(() => {
      setTiempoRestante(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [items.length]);

  const formatearTiempo = (segundos: number) => {
    const mins = Math.floor(segundos / 60);
    const segs = segundos % 60;
    return `${mins.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
  };

  // Validación de Cupones Usados (Requisito 13)
  const handleAplicarCupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigoCupon.trim()) return;

    try {
      // Llamada al backend para validar cupón
      const res = await api.post('/promociones/validar', { codigo: codigoCupon });
      
      if (res.data.usado) {
        setMensajeCupon({ texto: "Cupón ya utilizado", esError: true });
      } else {
        aplicarPromocion(res.data.promocion);
        setMensajeCupon({ texto: "¡Cupón aplicado con éxito!", esError: false });
        setCodigoCupon('');
      }
    } catch (err: any) {
      if (err.response?.status === 400 && err.response?.data?.mensaje === "Cupón ya utilizado") {
        setMensajeCupon({ texto: "Cupón ya utilizado", esError: true });
      } else {
        setMensajeCupon({ texto: err.response?.data?.mensaje || "Cupón inválido o expirado", esError: true });
      }
    }
  };

  const itemsConErrorStock = items.filter(item => {
    if (item.es_canje) return false;
    const stockActual = productosStock[item.id] ?? productosStock[Number(item.id)];
    return stockActual !== undefined && stockActual <= 0;
  });

  const hayItemsAgotados = itemsConErrorStock.length > 0;

  if (items.length === 0) {
    return (
      <div className="flex-grow bg-[#FAF6F0] flex flex-col items-center justify-center py-24 px-4 animate-fade-in text-[#382320]">
        <div className="w-20 h-20 rounded-full bg-white border border-[#8c6756]/20 flex items-center justify-center mb-5 shadow-sm">
          <ShoppingBag size={36} className="text-[#8c6756]" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#382320] mb-2 font-display">Tu carrito está vacío</h2>
        <p className="text-stone-600 mb-6 text-sm font-medium text-center max-w-xs">
          Explora nuestro menú y añade tus favoritos.
        </p>
        <Link 
          to="/menu" 
          className="px-8 py-3.5 bg-[#4e362e] hover:bg-[#382320] text-white font-bold rounded-2xl transition-all shadow-md active:scale-95 text-sm"
        >
          Explorar Menú
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-[#FAF6F0] py-12 px-4 sm:px-6 lg:px-8 text-[#382320]">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-display font-bold text-coffee-900 mb-4 animate-fade-in">Carrito de Compras</h1>
        
        {/* Banner Requisito 12: Reserva Temporal de Productos */}
        <div className="mb-6 p-4 bg-amber-50/80 border border-amber-200/80 backdrop-blur-md rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 shadow-xs">
          <div className="flex items-center gap-3">
            <Clock size={22} className="text-amber-700 flex-shrink-0 animate-pulse" />
            <p className="text-sm font-medium">
              Tus productos están <strong>reservados temporalmente</strong> mientras completas tu orden.
            </p>
          </div>
          <div className="bg-amber-100/80 px-3.5 py-1.5 rounded-xl border border-amber-300/60 font-mono font-bold text-sm text-amber-950 flex items-center gap-1.5 self-start sm:self-auto">
            <span>Tiempo restante:</span>
            <span className="text-amber-700">{formatearTiempo(tiempoRestante)}</span>
          </div>
        </div>

        {hayItemsAgotados && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-800 animate-slide-up">
            <AlertTriangle size={24} className="text-red-600 flex-shrink-0" />
            <p className="text-sm font-medium">
              Algunos productos de tu carrito ya <strong>no tienen stock disponible (AGOTADOS)</strong>. Por favor remuévelos para poder continuar.
            </p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Lista de Productos */}
          <div className="lg:w-2/3 animate-slide-up">
            <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white/60 overflow-hidden">
              <ul className="divide-y divide-coffee-100/60">
                {items.map((item) => {
                  const stockActual = productosStock[item.id] ?? productosStock[Number(item.id)];
                  const stockMax = stockActual !== undefined ? stockActual : (item.stock ?? 9999);
                  const sinStock = !item.es_canje && stockMax <= 0;
                  const esMaximo = stockMax < 9999 && item.cantidad >= stockMax;

                  return (
                    <li 
                      key={`${item.id}-${item.es_canje ? 'canje' : 'normal'}`} 
                      className={`p-6 flex flex-col sm:flex-row items-center gap-6 transition-colors ${
                        sinStock ? 'bg-red-50/40 border-l-4 border-l-red-500' : 'hover:bg-coffee-50/50'
                      }`}
                    >
                      <img 
                        src={item.imagen} 
                        alt={item.nombre} 
                        className={`w-24 h-24 rounded-2xl object-cover shadow-sm ${sinStock ? 'grayscale-[50%]' : ''}`}
                      />
                      
                      <div className="flex-grow text-center sm:text-left">
                        <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                          <h3 className="text-xl font-bold text-coffee-900 mb-1">{item.nombre}</h3>
                          {sinStock && (
                            <span className="bg-red-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                              Agotado
                            </span>
                          )}
                          {item.es_canje && (
                            <span className="bg-[#382320] text-white font-black text-[10px] px-2.5 py-0.5 rounded-full border border-[#4e362e] uppercase tracking-wider shadow-2xs">
                              RECOMPENSA
                            </span>
                          )}
                        </div>
                        
                        <p className="text-coffee-700 font-bold text-base">
                          {item.es_canje ? 'Q0.00 (Canje)' : `Q${item.precio.toFixed(2)}`}
                        </p>

                        {sinStock && (
                          <p className="text-xs font-bold text-red-600 mt-1 flex items-center justify-center sm:justify-start gap-1">
                            <AlertTriangle size={13} />
                            Producto no disponible en este momento
                          </p>
                        )}
                      </div>
                      
                      {/* Controles de Cantidad */}
                      <div className="flex flex-col items-center sm:items-end">
                        {!item.es_canje ? (
                          <div className="flex items-center gap-4 bg-cream rounded-full px-3 py-1.5 border border-coffee-100 shadow-2xs">
                            <button 
                              onClick={() => actualizarCantidad(item.id, item.cantidad - 1, stockMax, item.es_canje)}
                              className="p-1.5 rounded-full text-coffee-600 hover:bg-coffee-200 transition-colors disabled:opacity-40 cursor-pointer"
                              disabled={item.cantidad <= 1 || sinStock}
                              title="Disminuir cantidad"
                            >
                              <Minus size={16} />
                            </button>

                            <span className="font-bold text-coffee-950 min-w-[1.25rem] text-center text-sm">{item.cantidad}</span>

                            <button 
                              onClick={() => {
                                if (esMaximo) {
                                  setModalStockInfo({ nombre: item.nombre, stock: stockMax });
                                  return;
                                }
                                actualizarCantidad(item.id, item.cantidad + 1, stockMax, item.es_canje);
                              }}
                              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                                esMaximo || sinStock 
                                  ? 'text-gray-300 cursor-not-allowed opacity-40' 
                                  : 'text-coffee-600 hover:bg-coffee-200'
                              }`}
                              disabled={sinStock}
                              title={esMaximo ? `Límite de stock alcanzado (${stockMax} disponibles)` : 'Aumentar cantidad'}
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-bold text-stone-600 bg-stone-100 px-3 py-1.5 rounded-full border border-stone-200">
                            1 Unidad
                          </span>
                        )}
                      </div>

                      <div className="text-right sm:w-24 font-bold text-lg text-coffee-900">
                        {item.es_canje ? 'Q0.00' : `Q${(item.precio * item.cantidad).toFixed(2)}`}
                      </div>

                      <button 
                        onClick={() => removerDelCarrito(item.id, item.es_canje)}
                        className="p-3 text-coffee-400 hover:text-coffee-950 hover:bg-black/5 rounded-full transition-all cursor-pointer"
                        title="Eliminar producto"
                      >
                        <Trash2 size={20} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Resumen de Compra */}
          <div className="lg:w-1/3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="bg-white/85 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white/60 p-8 sticky top-28">
              <h2 className="text-2xl font-bold text-coffee-950 mb-6">Resumen del Pedido</h2>
              
              {/* Formulario Requisito 13: Aplicar Cupón */}
              {!promocionAplicada && (
                <form onSubmit={handleAplicarCupon} className="mb-6">
                  <label className="block text-xs font-bold text-coffee-800 uppercase tracking-wider mb-2">
                    ¿Tienes un cupón?
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-grow">
                      <Tag size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-coffee-400" />
                      <input 
                        type="text"
                        value={codigoCupon}
                        onChange={(e) => setCodigoCupon(e.target.value.toUpperCase())}
                        placeholder="CÓDIGO"
                        className="w-full pl-9 pr-3 py-2.5 bg-white border border-coffee-200 rounded-xl text-sm font-semibold text-coffee-950 placeholder:text-coffee-300 focus:outline-none focus:border-coffee-800 transition-colors uppercase"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="px-4 py-2.5 bg-[#4e362e] hover:bg-[#382320] text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </div>
                  {mensajeCupon && (
                    <p className={`text-xs font-bold mt-2 ${mensajeCupon.esError ? 'text-red-600' : 'text-emerald-600'}`}>
                      {mensajeCupon.texto}
                    </p>
                  )}
                </form>
              )}

              {/* Lista de Ítems */}
              <div className="space-y-2.5 mb-5 pb-5 border-b border-coffee-100/60 max-h-48 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={`${item.id}-${item.es_canje ? 'canje' : 'normal'}`} className="flex justify-between items-center text-sm">
                    <span className="text-coffee-900 font-medium truncate pr-2">
                      <span className="font-bold text-coffee-950 mr-1.5">{item.cantidad}</span> 
                      {item.nombre}
                      {item.es_canje && <span className="ml-1.5 text-[10px] bg-[#382320] text-white font-black px-2 py-0.5 rounded-md uppercase">RECOMPENSA</span>}
                    </span>
                    <span className="font-bold text-coffee-950 flex-shrink-0">
                      {item.es_canje ? 'Q0.00' : `Q${(item.precio * item.cantidad).toFixed(2)}`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-3.5 mb-6">
                <div className="flex justify-between text-coffee-800 font-medium text-sm">
                  <span>Subtotal</span>
                  <span className="font-bold text-coffee-950">Q{subtotal.toFixed(2)}</span>
                </div>

                {promocionAplicada && descuentoPromocion > 0 && (
                  <div className="flex justify-between items-center text-sm bg-[#36221c]/5 backdrop-blur-md px-4 py-3 rounded-2xl border border-[#36221c]/10 text-coffee-950">
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="bg-[#36221c] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full tracking-wider uppercase flex-shrink-0">
                        {promocionAplicada.descuento_porcentaje}% OFF
                      </span>
                      <span className="text-coffee-950 font-semibold text-xs whitespace-normal">
                        {promocionAplicada.nombre}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-bold text-coffee-950 text-sm tracking-tight">
                        -Q{descuentoPromocion.toFixed(2)}
                      </span>
                      <button 
                        onClick={() => {
                          removerPromocion();
                          setMensajeCupon(null);
                        }} 
                        className="text-coffee-400 hover:text-coffee-950 p-1 hover:bg-black/5 rounded-full transition-all cursor-pointer" 
                        title="Quitar descuento"
                      >
                        <X size={14} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-between text-coffee-800 font-medium text-sm">
                  <span>Costo de envío</span>
                  <span className="text-coffee-950 font-bold">Gratis</span>
                </div>
              </div>

              <div className="border-t border-coffee-100/60 pt-6 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-lg font-semibold text-coffee-950">Total a pagar</span>
                  <span className="text-3xl font-display font-bold text-coffee-950">Q{total.toFixed(2)}</span>
                </div>
                <p className="text-xs text-coffee-600 text-right mt-1">Incluye impuestos aplicables</p>
              </div>

              {hayItemsAgotados ? (
                <button
                  disabled
                  className="w-full bg-gray-300 text-gray-500 cursor-not-allowed text-lg font-bold py-4 rounded-2xl flex items-center justify-center gap-2"
                >
                  <span>Elimina ítems agotados</span>
                </button>
              ) : (
                <Link 
                  to="/checkout" 
                  className="w-full bg-[#36221c] hover:bg-black text-white font-bold text-lg py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2 group active:scale-95 cursor-pointer"
                >
                  Proceder al Checkout
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Stock */}
      {modalStockInfo && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xl animate-fade-in overflow-y-auto"
          onClick={() => setModalStockInfo(null)}
        >
          <div 
            className="bg-white/75 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-2xl relative text-center border border-white/80 animate-slide-up my-auto text-coffee-950"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setModalStockInfo(null)} 
              className="absolute top-5 right-5 text-coffee-600 hover:text-coffee-950 bg-white/60 hover:bg-white backdrop-blur-md rounded-full p-2 transition-all shadow-xs"
            >
              <X size={18} />
            </button>

            <div className="w-20 h-20 bg-gradient-to-br from-coffee-100/80 to-white/90 backdrop-blur-md border border-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
              <Coffee size={34} className="text-coffee-900" />
            </div>

            <h3 className="text-2xl font-bold text-coffee-950 mb-3 font-display tracking-tight">
              Disponibilidad Exclusiva
            </h3>

            <p className="text-coffee-800 text-sm leading-relaxed mb-8 px-1">
              Solo contamos con <strong className="text-coffee-950 font-black">{modalStockInfo.stock} {modalStockInfo.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}</strong> de <span className="font-bold text-coffee-950">"{modalStockInfo.nombre}"</span>.
            </p>

            <button 
              onClick={() => setModalStockInfo(null)}
              className="w-full py-4 bg-[#36221c] hover:bg-black text-white font-bold text-base rounded-2xl transition-all shadow-xl active:scale-95 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
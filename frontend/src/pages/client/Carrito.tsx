import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, X, AlertTriangle, Coffee, Loader2, MapPin, Gift } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function Carrito() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { 
    items, 
    agregarAlCarrito,
    actualizarCantidad, 
    removerDelCarrito, 
    subtotal, 
    descuentoPromocion, 
    promocionAplicada, 
    removerPromocion, 
    total 
  } = useCart();

  const [productosStock, setProductosStock] = useState<Record<number, number>>({});
  const [modalStockInfo, setModalStockInfo] = useState<{ nombre: string; stock: number } | null>(null);
  const [buscandoEnvio, setBuscandoEnvio] = useState(false);
  const [validandoGps, setValidandoGps] = useState(false);
  const [mostrarModalGps, setMostrarModalGps] = useState(false);
  const [errorGpsMsg, setErrorGpsMsg] = useState<string | null>(null);

  const [puntosDisponibles, setPuntosDisponibles] = useState<number>(0);
  const [recompensas, setRecompensas] = useState<any[]>([]);
  const [mostrarModalRecompensas, setMostrarModalRecompensas] = useState(false);
  const [exitoToast, setExitoToast] = useState<string | null>(null);

  useEffect(() => {
    if (usuario) {
      api.get('/cliente/perfil')
        .then(res => setPuntosDisponibles(res.data.puntos || 0))
        .catch(err => console.error("Error obteniendo puntos en carrito:", err));

      api.get('/recompensas')
        .then(res => setRecompensas(res.data || []))
        .catch(err => console.error("Error obteniendo recompensas en carrito:", err));
    }
  }, [usuario]);

  const puntosUsadosEnCarrito = items
    .filter(i => i.es_canje)
    .reduce((sum, i) => sum + Number(i.puntos_requeridos || 0) * (i.cantidad || 1), 0);

  const puntosDisponiblesReales = Math.max(puntosDisponibles - puntosUsadosEnCarrito, 0);
  const totalCanjesEnCarrito = items.filter(i => i.es_canje).reduce((sum, i) => sum + i.cantidad, 0);

  const handleCanjearEnCarrito = (rec: any) => {
    const puntosReq = Number(rec.puntos_requeridos || 0);
    if (totalCanjesEnCarrito >= 3 || puntosDisponiblesReales < puntosReq) return;

    const nombreProd = rec.nombre_producto || rec.nombre || 'Producto Recompensa';
    const recId = rec.recompensa_id || rec.id;
    const prodId = rec.producto_id || rec.id;

    agregarAlCarrito({
      id: Number(prodId),
      nombre: `${nombreProd} (Canje)`,
      precio: 0.01,
      imagen: rec.imagen_url || '',
      cantidad: 1,
      es_canje: true,
      recompensa_id: Number(recId),
      puntos_requeridos: puntosReq
    });

    setExitoToast(`¡${nombreProd} agregada a tu carrito!`);
    setTimeout(() => setExitoToast(null), 3000);
  };

  useEffect(() => {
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

  // Costo de envío exacto calculado directamente del subtotal
  const costoEnvio = items.length === 0 || subtotal <= 0 ? 0 : subtotal < 25 ? 15 : subtotal < 50 ? 10 : 0;

  const itemsConErrorStock = items.filter(item => {
    const stockActual = productosStock[item.id] ?? productosStock[Number(item.id)];
    return stockActual !== undefined && stockActual <= 0;
  });

  const hayItemsAgotados = itemsConErrorStock.length > 0;

  const handleProcederCheckout = () => {
    setErrorGpsMsg(null);

    // Si ya tenemos coordenadas guardadas de esta sesión
    const savedLat = sessionStorage.getItem('checkout_lat');
    const savedLng = sessionStorage.getItem('checkout_lng');
    if (savedLat && savedLng) {
      navigate('/checkout');
      return;
    }

    if (!('geolocation' in navigator)) {
      navigate('/checkout');
      return;
    }

    setValidandoGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        sessionStorage.setItem('checkout_lat', String(pos.coords.latitude));
        sessionStorage.setItem('checkout_lng', String(pos.coords.longitude));
        setValidandoGps(false);
        setMostrarModalGps(false);
        navigate('/checkout');
      },
      (err) => {
        console.error("Error solicitando geolocalización nativa:", err);
        setValidandoGps(false);
        sessionStorage.removeItem('checkout_lat');
        sessionStorage.removeItem('checkout_lng');
        setMostrarModalGps(true);
      }
    );
  };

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
        <h1 className="text-4xl font-display font-bold text-coffee-900 mb-6 animate-fade-in">Carrito de Compras</h1>
        
        {hayItemsAgotados && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-800 animate-slide-up">
            <AlertTriangle size={24} className="text-red-600 flex-shrink-0" />
            <p className="text-sm font-medium">
              Algunos productos de tu carrito ya <strong>no tienen stock disponible (AGOTADOS)</strong>. Por favor remuévelos para poder continuar con tu compra.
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
                  const sinStock = stockMax <= 0;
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
                        
                        <p className="text-coffee-700 font-bold text-base">Q{item.precio.toFixed(2)}</p>
                      </div>
                      
                      {/* Controles de Cantidad */}
                      <div className="flex flex-col items-center sm:items-end">
                        <div className="flex items-center gap-4 bg-cream rounded-full px-3 py-1.5 border border-coffee-100 shadow-2xs">
                          <button 
                            onClick={() => actualizarCantidad(item.id, item.cantidad - 1, stockMax, item.es_canje)}
                            className="p-1.5 rounded-full text-coffee-600 hover:bg-coffee-200 transition-colors disabled:opacity-40"
                            disabled={item.cantidad <= 1 || sinStock}
                            title="Disminuir cantidad"
                          >
                            <Minus size={16} />
                          </button>

                          <span className="font-bold text-coffee-950 min-w-[1.25rem] text-center text-sm">{item.cantidad}</span>

                          <button 
                            onClick={() => {
                              if (item.es_canje) return;
                              if (esMaximo) {
                                setModalStockInfo({ nombre: item.nombre, stock: stockMax });
                                return;
                              }
                              actualizarCantidad(item.id, item.cantidad + 1, stockMax, item.es_canje);
                            }}
                            className={`p-1.5 rounded-full transition-colors ${
                              item.es_canje || esMaximo || sinStock 
                                ? 'text-gray-300 cursor-not-allowed opacity-40' 
                                : 'text-[#8c6756] hover:bg-stone-200'
                            }`}
                            disabled={!!item.es_canje || sinStock}
                            title={item.es_canje ? 'Recompensa individual (máximo 1 por canje)' : (esMaximo ? `Límite de stock alcanzado (${stockMax} disponibles)` : 'Aumentar cantidad')}
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="text-right sm:w-24 font-bold text-lg text-coffee-900">
                        Q{(item.precio * item.cantidad).toFixed(2)}
                      </div>

                      <button 
                        onClick={() => removerDelCarrito(item.id, item.es_canje)}
                        className="p-3 text-coffee-400 hover:text-coffee-950 hover:bg-black/5 rounded-full transition-all"
                        title="Eliminar producto"
                      >
                        <Trash2 size={20} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Banner para Canjear Recompensas en el Carrito (Abajo de los productos agregados) */}
            {usuario && totalCanjesEnCarrito < 3 && (
              <div className="mt-6 p-5 rounded-[2rem] bg-white/80 backdrop-blur-2xl border border-white/60 shadow-md text-[#382320] flex items-center justify-between gap-4 animate-fade-in">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 bg-[#382320] text-white rounded-2xl flex-shrink-0 shadow-xs">
                    <Gift size={20} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-[#382320] font-display">¿Deseas canjear recompensas?</h4>
                    <p className="text-stone-500 text-xs font-medium mt-0.5">Canjea tus puntos acumulados por productos gratis.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMostrarModalRecompensas(true)}
                  className="px-5 py-2.5 bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer whitespace-nowrap active:scale-95"
                >
                  Canjear
                </button>
              </div>
            )}
          </div>

          {/* Resumen de Compra */}
          <div className="lg:w-1/3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="bg-white/85 backdrop-blur-2xl rounded-[2.5rem] shadow-xl border border-white/60 p-8 sticky top-28">
              <h2 className="text-2xl font-bold text-coffee-950 mb-6">Resumen del Pedido</h2>
              
              {/* Lista de Ítems Detallada */}
              <div className="space-y-2.5 mb-5 pb-5 border-b border-coffee-100/60 max-h-48 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={`${item.id}-${item.es_canje ? 'canje' : 'normal'}`} className="flex justify-between items-center text-sm">
                    <span className="text-coffee-900 font-medium truncate pr-2">
                      <span className="font-bold text-coffee-950 mr-1.5">{item.cantidad}</span> 
                      {item.nombre}
                      {item.es_canje && <span className="ml-1.5 text-[10px] bg-[#382320] text-white font-black px-2 py-0.5 rounded-md border border-[#4e362e] uppercase tracking-wider">RECOMPENSA</span>}
                    </span>
                    <span className="font-bold text-coffee-950 flex-shrink-0">Q{(item.precio * item.cantidad).toFixed(2)}</span>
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
                        onClick={removerPromocion} 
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
                  {buscandoEnvio ? (
                    <Loader2 size={14} className="animate-spin text-coffee-500" />
                  ) : costoEnvio === 0 ? (
                    <span className="text-green-700 font-bold">Gratis</span>
                  ) : (
                    <span className="text-coffee-950 font-bold">Q{costoEnvio.toFixed(2)}</span>
                  )}
                </div>
              </div>

              <div className="border-t border-coffee-100/60 pt-6 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-lg font-semibold text-coffee-950">Total a pagar</span>
                  <span className="text-3xl font-display font-bold text-coffee-950">Q{(total + costoEnvio).toFixed(2)}</span>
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
                <button
                  onClick={handleProcederCheckout}
                  className="w-full bg-[#36221c] hover:bg-black text-white font-bold text-lg py-4 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2 group active:scale-95 cursor-pointer"
                >
                  Proceder al Checkout <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Emergente Estilo Apple Glassmorphism de Disponibilidad de Stock */}
      {modalStockInfo && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xl animate-fade-in overflow-y-auto"
          onClick={() => setModalStockInfo(null)}
        >
          <div 
            className="bg-white/75 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-[0_32px_64px_-12px_rgba(0,0,0,0.25)] relative text-center border border-white/80 animate-slide-up my-auto text-coffee-950"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setModalStockInfo(null)} 
              className="absolute top-5 right-5 text-coffee-600 hover:text-coffee-950 bg-white/60 hover:bg-white backdrop-blur-md rounded-full p-2 transition-all shadow-xs"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>

            {/* Icono de Taza de Café en esfera traslúcida estilo Apple */}
            <div className="w-20 h-20 bg-gradient-to-br from-coffee-100/80 to-white/90 backdrop-blur-md border border-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
              <Coffee size={34} className="text-coffee-900 drop-shadow-xs" />
            </div>

            <h3 className="text-2xl font-bold text-coffee-950 mb-3 font-display tracking-tight">
              Disponibilidad Exclusiva
            </h3>

            <p className="text-coffee-800 text-sm leading-relaxed mb-8 px-1">
              Nuestros productos artesanales son recién preparados y están volando. En este momento solo contamos con <strong className="text-coffee-950 font-black">{modalStockInfo.stock} {modalStockInfo.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}</strong> de <span className="font-bold text-coffee-950">"{modalStockInfo.nombre}"</span>. ¡Vuelve pronto por más! Lamentamos los inconvenientes.
            </p>

            <button 
              onClick={() => setModalStockInfo(null)}
              className="w-full py-4 bg-[#36221c] hover:bg-black text-white font-bold text-base rounded-2xl backdrop-blur-md transition-all shadow-xl hover:shadow-2xl active:scale-95 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* Modal de Permiso de Ubicación GPS elegante en Carrito */}
      {mostrarModalGps && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xl animate-fade-in overflow-y-auto"
          onClick={() => setMostrarModalGps(false)}
        >
          <div 
            className="bg-white/90 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-[0_32px_64px_-12px_rgba(0,0,0,0.25)] relative text-center border border-white/80 animate-slide-up my-auto text-[#382320]"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setMostrarModalGps(false)} 
              className="absolute top-5 right-5 text-stone-500 hover:text-[#382320] bg-stone-100 hover:bg-stone-200 rounded-full p-2 transition-all shadow-xs cursor-pointer"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>

            <div className="w-20 h-20 bg-[#382320] text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-md border border-[#4e362e]">
              <MapPin size={36} />
            </div>

            <h3 className="text-2xl font-extrabold text-[#382320] mb-3 font-display tracking-tight">
              Permiso de Ubicación Requerido
            </h3>

            <p className="text-stone-600 font-medium text-sm leading-relaxed mb-4">
              Permite el acceso a tu ubicación para realizar el pedido.
            </p>

            {errorGpsMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-xl text-left leading-relaxed">
                {errorGpsMsg}
              </div>
            )}

            <button 
              type="button"
              disabled={validandoGps}
              onClick={() => {
                setValidandoGps(true);
                setErrorGpsMsg(null);

                if (!('geolocation' in navigator)) {
                  setErrorGpsMsg('Tu navegador no admite geolocalización.');
                  setValidandoGps(false);
                  return;
                }

                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    sessionStorage.setItem('checkout_lat', String(pos.coords.latitude));
                    sessionStorage.setItem('checkout_lng', String(pos.coords.longitude));
                    setValidandoGps(false);
                    setMostrarModalGps(false);
                    navigate('/checkout');
                  },
                  (err) => {
                    console.error("Error geolocalización en carrito:", err);
                    setValidandoGps(false);
                    sessionStorage.removeItem('checkout_lat');
                    sessionStorage.removeItem('checkout_lng');
                    setErrorGpsMsg('Por favor concede el permiso de ubicación a tu navegador para realizar el pedido.');
                  }
                );
              }}
              className="w-full py-4 bg-[#382320] hover:bg-black text-white font-extrabold text-sm uppercase tracking-wider rounded-2xl transition-all shadow-lg active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-[#4e362e]"
            >
              {validandoGps ? (
                <><Loader2 size={18} className="animate-spin" /> Concediendo permiso...</>
              ) : (
                <>Conceder permiso</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Modal Emergente de Canje de Recompensas */}
      {mostrarModalRecompensas && (
        <div 
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-fade-in cursor-pointer"
          onClick={() => setMostrarModalRecompensas(false)}
        >
          <div 
            className="bg-white rounded-[2.5rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 relative max-h-[85vh] flex flex-col text-[#382320] cursor-default transition-all duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMostrarModalRecompensas(false)}
              className="absolute top-5 right-5 p-2 text-stone-400 hover:text-[#382320] rounded-full hover:bg-stone-100 transition-colors"
            >
              <X size={20} />
            </button>

            {totalCanjesEnCarrito < 3 && (
              <div className="flex items-center gap-3 mb-4 pr-8">
                <div className="p-3 bg-[#382320] text-white rounded-2xl">
                  <Gift size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold font-display text-[#382320]">Canjear Recompensas</h3>
                  <p className="text-stone-500 text-xs font-medium">
                    Puntos disponibles: <strong className="text-[#8c6756] font-mono text-sm">{puntosDisponiblesReales} PTS</strong>
                  </p>
                </div>
              </div>
            )}

            {exitoToast && (
              <div className="mb-4 bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold px-4 py-2.5 rounded-xl animate-fade-in">
                {exitoToast}
              </div>
            )}

            <div className="overflow-y-auto space-y-3 pr-1 flex-grow">
              {totalCanjesEnCarrito >= 3 ? (
                <div className="text-center py-8 px-6 bg-stone-50 rounded-[2rem] border border-stone-200/80 animate-fade-in my-auto">
                  <div className="w-12 h-12 bg-[#382320] text-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-md border border-[#4e362e]">
                    <Gift size={22} />
                  </div>
                  <h4 className="text-lg font-extrabold text-[#382320] font-display mb-1.5">
                    ¡Nos encanta consentirte!
                  </h4>
                  <p className="text-stone-600 text-xs font-medium leading-relaxed max-w-xs mx-auto">
                    Has alcanzado el límite de 3 recompensas para este pedido. Puedes seguir canjeando tus puntos en tus próximos pedidos.
                  </p>
                </div>
              ) : (
                (() => {
                  const disponibles = recompensas.filter((rec: any) => {
                    const recId = rec.recompensa_id || rec.id;
                    const yaEstaEnCarrito = items.some(i => i.es_canje && Number(i.recompensa_id || i.id) === Number(recId));
                    const puntosReq = Number(rec.puntos_requeridos || 0);
                    return !yaEstaEnCarrito && puntosDisponiblesReales >= puntosReq;
                  });

                  if (disponibles.length === 0) {
                    return (
                      <div className="text-center py-8 text-stone-400 font-medium text-xs">
                        No hay más recompensas disponibles para tus puntos actuales.
                      </div>
                    );
                  }

                  return disponibles.map((rec: any) => {
                    const recId = rec.recompensa_id || rec.id;
                    const puntosReq = Number(rec.puntos_requeridos || 0);
                    const nombreMostrar = rec.nombre_producto || rec.nombre || 'Recompensa';

                    return (
                      <div 
                        key={recId} 
                        className="bg-stone-50 border border-stone-200/80 rounded-2xl p-4 flex items-center justify-between gap-3 transition-all duration-300 animate-fade-in"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {rec.imagen_url ? (
                            <img src={rec.imagen_url} alt={nombreMostrar} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                          ) : (
                            <div className="w-12 h-12 bg-stone-200 rounded-xl flex items-center justify-center text-stone-400 flex-shrink-0">
                              <Coffee size={20} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="font-extrabold text-[#382320] text-sm truncate">{nombreMostrar}</h4>
                            <span className="text-[#8c6756] font-black text-xs font-mono">{puntosReq} PTS</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCanjearEnCarrito(rec)}
                          className="px-4 py-2 rounded-xl font-extrabold text-[11px] uppercase tracking-wider bg-[#382320] hover:bg-[#4e362e] text-white shadow-xs transition-all flex-shrink-0 whitespace-nowrap cursor-pointer active:scale-95"
                        >
                          Canjear
                        </button>
                      </div>
                    );
                  });
                })()
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

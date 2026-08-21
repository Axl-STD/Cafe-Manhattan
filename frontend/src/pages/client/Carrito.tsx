import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, X, AlertTriangle, Coffee } from 'lucide-react';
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
    removerPromocion, 
    total 
  } = useCart();

  const [productosStock, setProductosStock] = useState<Record<number, number>>({});
  const [modalStockInfo, setModalStockInfo] = useState<{ nombre: string; stock: number } | null>(null);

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

  const itemsConErrorStock = items.filter(item => {
    const stockActual = productosStock[item.id] ?? productosStock[Number(item.id)];
    return stockActual !== undefined && stockActual <= 0;
  });

  const hayItemsAgotados = itemsConErrorStock.length > 0;

  if (items.length === 0) {
    return (
      <div className="flex-grow bg-cream flex flex-col items-center justify-center py-20 px-4 animate-fade-in">
        <div className="bg-coffee-50 w-24 h-24 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag size={48} className="text-coffee-300" />
        </div>
        <h2 className="text-3xl font-display font-bold text-coffee-900 mb-4">Tu carrito está vacío</h2>
        <p className="text-coffee-600 mb-8 max-w-md text-center">
          Aún no has agregado ningún producto. Descubre nuestro menú y elige tus favoritos.
        </p>
        <Link to="/menu" className="btn-primary text-lg px-8 py-3">
          Explorar el Menú
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-cream py-12 px-4 sm:px-6 lg:px-8">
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
            <div className="bg-white rounded-3xl shadow-sm border border-coffee-100 overflow-hidden">
              <ul className="divide-y divide-coffee-100">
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
                            <span className="bg-amber-100 text-amber-900 font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-amber-300">
                              🎁 CANJE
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
                              if (esMaximo) {
                                setModalStockInfo({ nombre: item.nombre, stock: stockMax });
                                return;
                              }
                              actualizarCantidad(item.id, item.cantidad + 1, stockMax, item.es_canje);
                            }}
                            className={`p-1.5 rounded-full transition-colors ${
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
                      </div>

                      <div className="text-right sm:w-24 font-bold text-lg text-coffee-900">
                        Q{(item.precio * item.cantidad).toFixed(2)}
                      </div>

                      <button 
                        onClick={() => removerDelCarrito(item.id, item.es_canje)}
                        className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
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
            <div className="bg-white rounded-3xl shadow-sm border border-coffee-100 p-8 sticky top-28">
              <h2 className="text-2xl font-bold text-coffee-900 mb-6">Resumen del Pedido</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-coffee-700">
                  <span>Subtotal ({items.reduce((acc, item) => acc + item.cantidad, 0)} productos)</span>
                  <span>Q{subtotal.toFixed(2)}</span>
                </div>

                {promocionAplicada && descuentoPromocion > 0 && (
                  <div className="flex justify-between items-center text-sm text-green-800 bg-green-50/80 p-3 rounded-2xl border border-green-200">
                    <div className="flex items-center gap-2 truncate pr-2">
                      <Tag size={16} className="text-green-600 flex-shrink-0" />
                      <span className="font-bold truncate">{promocionAplicada.descuento_porcentaje}% OFF ({promocionAplicada.nombre})</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-bold text-green-700">-Q{descuentoPromocion.toFixed(2)}</span>
                      <button 
                        onClick={removerPromocion} 
                        className="text-gray-400 hover:text-red-600 p-1 transition-colors" 
                        title="Quitar descuento"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-between text-coffee-700">
                  <span>Costo de envío</span>
                  <span className="text-green-600 font-medium">Gratis</span>
                </div>
              </div>

              <div className="border-t border-coffee-100 pt-6 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-lg font-medium text-coffee-900">Total a pagar</span>
                  <span className="text-3xl font-display font-bold text-coffee-600">Q{total.toFixed(2)}</span>
                </div>
                <p className="text-xs text-coffee-500 text-right mt-1">Incluye impuestos aplicables</p>
              </div>

              {hayItemsAgotados ? (
                <button
                  disabled
                  className="w-full bg-gray-300 text-gray-500 cursor-not-allowed text-lg font-bold py-4 rounded-xl flex items-center justify-center gap-2"
                >
                  <span>Elimina ítems agotados</span>
                </button>
              ) : (
                <Link 
                  to="/checkout" 
                  className="w-full btn-primary text-lg flex items-center justify-center gap-2 group py-4"
                >
                  Proceder al Checkout
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Emergente Estilo Apple Glassmorphism de Disponibilidad de Stock */}
      {modalStockInfo && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-lg animate-fade-in"
          onClick={() => setModalStockInfo(null)}
        >
          <div 
            className="bg-white/65 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] relative text-center border border-white/60 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setModalStockInfo(null)} 
              className="absolute top-5 right-5 text-gray-500 hover:text-black bg-white/40 hover:bg-white/70 backdrop-blur-md rounded-full p-2 transition-all shadow-xs"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>

            {/* Icono de Taza de Café de Lucide (NO emoji) en círculo de cristal */}
            <div className="w-20 h-20 bg-white/50 backdrop-blur-md border border-white/70 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Coffee size={36} className="text-coffee-800 drop-shadow-xs" />
            </div>

            <h3 className="text-2xl font-bold text-coffee-950 mb-3 font-display tracking-tight">
              Disponibilidad Máxima
            </h3>

            <p className="text-coffee-800 text-sm leading-relaxed mb-8 px-1">
              Lo sentimos, solo tenemos <strong className="text-coffee-950 font-extrabold">{modalStockInfo.stock} {modalStockInfo.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}</strong> en stock para <span className="font-bold text-coffee-950">"{modalStockInfo.nombre}"</span>. Lamentamos los inconvenientes.
            </p>

            <button 
              onClick={() => setModalStockInfo(null)}
              className="w-full py-4 bg-[#36221c]/90 hover:bg-black text-white font-bold text-base rounded-2xl backdrop-blur-md transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

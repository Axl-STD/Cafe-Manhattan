import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function Carrito() {
  const { items, actualizarCantidad, removerDelCarrito, removerItem, total, promocionAplicada, aplicarPromocion, removerPromocion } = useCart() as any;
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [codigoCupon, setCodigoCupon] = useState('');
  const [errorCupon, setErrorCupon] = useState('');

  // Función fallback para eliminar del carrito según como esté nombrada en tu context
  const funcionEliminar = removerDelCarrito || removerItem;

  // Cupones manuales de prueba con 'id' numérico para cumplir con PromocionAplicada
  const CUPONES_VALIDOS: Record<string, { id: number; nombre: string; descuento_porcentaje: number }> = {
    'DESCUENTO10': { id: 101, nombre: '10% OFF Cupon', descuento_porcentaje: 10 },
    'CAFE20': { id: 102, nombre: '20% OFF Café', descuento_porcentaje: 20 },
    'BIENVENIDA': { id: 103, nombre: '15% OFF Bienvenida', descuento_porcentaje: 15 }
  };

  const handleAplicarCupon = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorCupon('');
    const codigoClean = codigoCupon.trim().toUpperCase();

    // Validar si el cupón ya fue utilizado en localStorage
    const cuponesUsados: string[] = JSON.parse(localStorage.getItem('cupones_usados') || '[]');
    if (cuponesUsados.includes(codigoClean)) {
      setErrorCupon('Este cupón ya fue utilizado.');
      return;
    }

    const promoEncontrada = CUPONES_VALIDOS[codigoClean];

    if (promoEncontrada) {
      aplicarPromocion({
        id: promoEncontrada.id, // número
        nombre: promoEncontrada.nombre,
        descuento_porcentaje: promoEncontrada.descuento_porcentaje
      });
      setCodigoCupon('');
    } else {
      setErrorCupon('Código de descuento no válido.');
    }
  };

  const subtotal = items.reduce((acc: any, item: any) => acc + item.precio * item.cantidad, 0);
  const descuentoMonto = promocionAplicada 
    ? (subtotal * (promocionAplicada.descuento_porcentaje / 100)) 
    : 0;
  const totalConDescuento = subtotal - descuentoMonto;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center p-4 text-[#382320]">
        <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mb-4 text-stone-400">
          <ShoppingBag size={36} />
        </div>
        <h2 className="text-2xl font-bold mb-2">Tu carrito está vacío</h2>
        <p className="text-stone-500 text-sm mb-6">Explora nuestro menú y añade tus bebidas y platillos favoritos.</p>
        <button
          onClick={() => navigate('/menu')}
          className="px-6 py-3 bg-[#382320] hover:bg-[#4e362e] text-white font-bold text-sm rounded-2xl flex items-center gap-2 transition-all cursor-pointer shadow-md"
        >
          <span>Ir al Menú</span>
          <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-[#382320]">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-6 font-display">Tu Carrito</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lista de Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item: any) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-stone-200/60 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  {item.imagen && (
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-2xl bg-stone-100"
                    />
                  )}
                  <div>
                    <h3 className="font-bold text-base sm:text-lg">{item.nombre}</h3>
                    <p className="text-xs text-stone-500 font-mono">Q{item.precio.toFixed(2)} c/u</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-stone-100 p-1.5 rounded-xl border border-stone-200">
                    <button
                      onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                      className="p-1 hover:bg-white rounded-lg transition-all text-stone-600 cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="text-xs font-bold font-mono px-1">{item.cantidad}</span>
                    <button
                      onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                      className="p-1 hover:bg-white rounded-lg transition-all text-stone-600 cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    onClick={() => funcionEliminar && funcionEliminar(item.id)}
                    className="p-2 text-stone-400 hover:text-red-500 transition-all cursor-pointer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen del Pedido */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-stone-200/60 space-y-4">
              <h2 className="text-lg font-bold border-b border-stone-100 pb-3">Resumen del Pedido</h2>

              {/* Cupón Aplicado / Formulario de Cupón */}
              {promocionAplicada ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between text-emerald-800">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-emerald-600" />
                    <div>
                      <p className="text-xs font-extrabold">{promocionAplicada.nombre}</p>
                      <p className="text-[10px] text-emerald-600 font-medium">{promocionAplicada.descuento_porcentaje}% de descuento</p>
                    </div>
                  </div>
                  <button
                    onClick={removerPromocion}
                    className="text-xs font-bold text-emerald-700 hover:text-red-500 underline cursor-pointer"
                  >
                    Quitar
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAplicarCupon} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Código de cupón"
                      value={codigoCupon}
                      onChange={(e) => setCodigoCupon(e.target.value)}
                      className="flex-grow px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs uppercase font-mono tracking-wider focus:outline-none focus:border-[#382320]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#382320] text-white text-xs font-bold rounded-xl hover:bg-[#4e362e] transition-all cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </div>
                  {errorCupon && <p className="text-[11px] text-red-500 font-medium">{errorCupon}</p>}
                </form>
              )}

              <div className="space-y-2 text-sm pt-2">
                <div className="flex justify-between text-stone-500">
                  <span>Subtotal</span>
                  <span className="font-mono">Q{subtotal.toFixed(2)}</span>
                </div>
                {promocionAplicada && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Descuento</span>
                    <span className="font-mono">-Q{descuentoMonto.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-[#382320] pt-2 border-t border-stone-100">
                  <span>Total</span>
                  <span className="font-mono">Q{totalConDescuento.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate(usuario ? '/checkout' : '/login')}
                className="w-full py-3.5 bg-[#382320] hover:bg-[#4e362e] text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <span>{usuario ? 'Proceder al Pago' : 'Inicia Sesión para Pagar'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
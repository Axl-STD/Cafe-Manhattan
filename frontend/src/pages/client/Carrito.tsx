import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function Carrito() {
  const { items, actualizarCantidad, removerDelCarrito, total } = useCart();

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
        <h1 className="text-4xl font-display font-bold text-coffee-900 mb-10 animate-fade-in">Carrito de Compras</h1>
        
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Lista de Productos */}
          <div className="lg:w-2/3 animate-slide-up">
            <div className="bg-white rounded-3xl shadow-sm border border-coffee-100 overflow-hidden">
              <ul className="divide-y divide-coffee-100">
                {items.map((item) => (
                  <li key={item.id} className="p-6 flex flex-col sm:flex-row items-center gap-6 hover:bg-coffee-50/50 transition-colors">
                    <img 
                      src={item.imagen} 
                      alt={item.nombre} 
                      className="w-24 h-24 rounded-2xl object-cover shadow-sm"
                    />
                    <div className="flex-grow text-center sm:text-left">
                      <h3 className="text-xl font-bold text-coffee-900 mb-1">{item.nombre}</h3>
                      <p className="text-coffee-600 font-medium">Q{item.precio.toFixed(2)}</p>
                    </div>
                    
                    {/* Controles de Cantidad */}
                    <div className="flex items-center gap-4 bg-cream rounded-full px-2 py-1 border border-coffee-100">
                      <button 
                        onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                        className="p-2 rounded-full text-coffee-600 hover:bg-coffee-200 transition-colors disabled:opacity-50"
                        disabled={item.cantidad <= 1}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="font-bold text-coffee-900 w-4 text-center">{item.cantidad}</span>
                      <button 
                        onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                        className="p-2 rounded-full text-coffee-600 hover:bg-coffee-200 transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="text-right sm:w-24 font-bold text-lg text-coffee-900">
                      Q{(item.precio * item.cantidad).toFixed(2)}
                    </div>

                    <button 
                      onClick={() => removerDelCarrito(item.id)}
                      className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                      title="Eliminar producto"
                    >
                      <Trash2 size={20} />
                    </button>
                  </li>
                ))}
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
                  <span>Q{total.toFixed(2)}</span>
                </div>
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

              <Link 
                to="/checkout" 
                className="w-full btn-primary text-lg flex items-center justify-center gap-2 group py-4"
              >
                Proceder al Checkout
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

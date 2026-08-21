import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

interface PromoModalProps {
  promociones?: any[];
  isOpen: boolean;
  onClose: () => void;
}

export default function PromotionModal({ promociones = [], isOpen, onClose }: PromoModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const cartContext = useCart();
  const agregarAlCarrito = cartContext?.agregarAlCarrito;

  // Definición del producto promocional actual
  const producto: any = promociones[currentIndex] || {
    id: 999,
    nombre: "Café Especial Moca Latte",
    precio: 25.00,
    imagen_url: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800",
    descripcion: "¡Aprovecha un 20% de descuento solo por hoy!"
  };

  const nextPromo = () => setCurrentIndex((prev) => (prev + 1) % promociones.length);
  const prevPromo = () => setCurrentIndex((prev) => (prev - 1 + promociones.length) % promociones.length);

  const handleCerrar = () => {
    onClose();
  };

  const handleOrdenar = () => {
    onClose();

    const estaAutenticado = Boolean(usuario || localStorage.getItem('token'));

    if (estaAutenticado) {
      if (typeof agregarAlCarrito === 'function') {
        agregarAlCarrito(producto as any);
      }
      navigate('/carrito');
    } else {
      // Si NO está autenticado, pasa la orden pendiente a la pantalla de Login
      navigate('/login', {
        state: {
          fromPromo: true,
          productoPendiente: producto,
          redirectTo: '/carrito'
        }
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
      onClick={handleCerrar}
    >
      <div 
        className="bg-[#f0f2f5] rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Botón de cerrar */}
        <button 
          onClick={handleCerrar}
          className="absolute top-4 right-4 z-10 bg-white/40 hover:bg-white/60 backdrop-blur-md text-gray-800 p-2 rounded-full transition-all"
        >
          <X size={16} strokeWidth={2.5} />
        </button>

        {/* Imagen Promocional */}
        <div className="relative h-56 w-full">
          {producto.imagen_url ? (
            <img src={producto.imagen_url} alt={producto.nombre} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gray-300 flex items-center justify-center">
              <span className="text-gray-500 font-medium text-sm">Sin imagen</span>
            </div>
          )}
          <span className="absolute bottom-4 left-4 bg-yellow-400 text-coffee-950 text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-1 shadow">
            PROMOCIÓN ESPECIAL
          </span>
          {promociones.length > 1 && (
            <>
              <button 
                onClick={prevPromo}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/50 hover:bg-white text-coffee-900 p-1 rounded-full shadow transition-all"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={nextPromo}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/50 hover:bg-white text-coffee-900 p-1 rounded-full shadow transition-all"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Información y Botón */}
        <div className="p-8 text-center bg-[#e4e7ec]">
          <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold mb-2">Cafetería Manhattan</p>
          <div className="min-h-[90px]">
            <h3 className="text-2xl font-black text-gray-800 mb-2 font-display leading-tight">{producto.nombre}</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed px-2 line-clamp-2">{producto.descripcion}</p>
          </div>
          
          <div className="text-3xl font-black text-gray-700 mb-8 mt-2 flex justify-center items-center gap-3">
            {producto.precio_original && <span className="text-sm text-gray-400 line-through">Q{producto.precio_original}</span>}
            Q{Number(producto.precio || 0).toFixed(2)}
          </div>

          <div className="flex items-center justify-between mt-2">
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800 font-medium text-xs transition-colors px-2">
              Ver menú completo
            </button>
            <button
              onClick={handleOrdenar}
              className="py-3 px-5 bg-[#665345] hover:bg-[#4d3e33] text-white text-sm font-medium rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
            >
              <ShoppingBag size={16} />
              <span>Añadir al carrito</span>
            </button>
          </div>
          
          {/* Indicadores */}
          {promociones.length > 1 && (
            <div className="flex justify-center gap-1.5 mt-5">
              {promociones.map((_, idx) => (
                <div key={idx} className={`h-1.5 rounded-full transition-all ${idx === currentIndex ? 'w-4 bg-[#665345]' : 'w-1.5 bg-gray-300'}`} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
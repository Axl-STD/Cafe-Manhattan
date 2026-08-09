import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

interface PromoModalProps {
  productoPromo?: any;
}

export default function PromotionModal({ productoPromo }: PromoModalProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const cartContext = useCart();
  const agregarAlCarrito = cartContext?.agregarAlCarrito;

  // Definición del producto promocional
  const producto: any = productoPromo || {
    id: 999,
    nombre: "Café Especial Moca Latte",
    precio: 25.00,
    imagen: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800",
    descripcion: "¡Aprovecha un 20% de descuento solo por hoy!"
  };

  useEffect(() => {
    // Se ejecuta solo una vez por sesión del navegador
    const yaMostrado = sessionStorage.getItem('promo_modal_visto');
    if (!yaMostrado) {
      setOpen(true);
    }
  }, []);

  const handleCerrar = () => {
    sessionStorage.setItem('promo_modal_visto', 'true');
    setOpen(false);
  };

  const handleOrdenar = () => {
    sessionStorage.setItem('promo_modal_visto', 'true');
    setOpen(false);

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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl relative border border-coffee-100">
        
        {/* Botón de cerrar */}
        <button 
          onClick={handleCerrar}
          className="absolute top-3 right-3 z-10 bg-white/80 hover:bg-white text-coffee-900 p-2 rounded-full shadow-md transition-all"
        >
          <X size={18} />
        </button>

        {/* Imagen Promocional */}
        <div className="relative h-48 w-full">
          <img src={producto.imagen} alt={producto.nombre} className="w-full h-full object-cover" />
          <span className="absolute bottom-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
            ¡Promoción Especial!
          </span>
        </div>

        {/* Información y Botón */}
        <div className="p-6 text-center">
          <h3 className="text-xl font-bold text-coffee-950 mb-1">{producto.nombre}</h3>
          <p className="text-xs text-coffee-600 mb-4">{producto.descripcion}</p>
          
          <div className="text-2xl font-black text-coffee-800 mb-6">
            Q{Number(producto.precio).toFixed(2)}
          </div>

          <button
            onClick={handleOrdenar}
            className="w-full py-3.5 bg-coffee-800 hover:bg-coffee-900 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            <ShoppingBag size={18} />
            <span>Ordenar y Añadir al Carrito</span>
          </button>
        </div>

      </div>
    </div>
  );
}
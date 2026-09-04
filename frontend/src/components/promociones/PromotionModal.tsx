import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowRight, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

interface PromoModalProps {
  promociones?: any[];
  isOpen: boolean;
  onClose: () => void;
}

export default function PromotionModal({ promociones = [], isOpen, onClose }: PromoModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mensajeAplicado, setMensajeAplicado] = useState(false);
  const navigate = useNavigate();
  const { aplicarPromocion } = useCart();
  const { usuario } = useAuth();

  /* Temporizador automático de 10 minutos (600,000 ms) */
  useEffect(() => {
    if (!isOpen || promociones.length === 0) return;

    const timer = setTimeout(() => {
      onClose();
    }, 600000);

    return () => clearTimeout(timer);
  }, [isOpen, currentIndex, promociones, onClose]);

  if (!isOpen || promociones.length === 0) return null;

  const promoActual = promociones[currentIndex] || promociones[0];

  const nextPromo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMensajeAplicado(false);
    setErrorPromo(null);
    setCurrentIndex((prev) => (prev + 1) % promociones.length);
  };
  
  const prevPromo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMensajeAplicado(false);
    setErrorPromo(null);
    setCurrentIndex((prev) => (prev - 1 + promociones.length) % promociones.length);
  };

  const handleBotonAccion = async () => {
    if (!usuario) {
      sessionStorage.setItem('promo_pendiente', JSON.stringify({
        id: promoActual.id,
        nombre: promoActual.nombre,
        descuento_porcentaje: Number(promoActual.descuento_porcentaje || 0)
      }));
      onClose();
      navigate('/login');
      return;
    }

    if (promoActual.is_applied) return;

    const res = await aplicarPromocion({
      id: promoActual.id,
      nombre: promoActual.nombre,
      descuento_porcentaje: Number(promoActual.descuento_porcentaje || 0)
    });

    if (!res.exito) return;

    setMensajeAplicado(true);
    setTimeout(() => {
      onClose();
      navigate('/menu');
    }, 1200);
  };

  return (
    <div 
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-xs sm:max-w-sm w-full animate-slide-up pointer-events-auto"
    >
      {/* Banner Casual Suave en Cristal Apple Glassmorphism */}
      <div 
        className="bg-white/90 backdrop-blur-3xl rounded-[2.5rem] overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] relative border border-white/90 text-[#382320] p-5 sm:p-6"
      >
        {/* Botón de cerrar */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-stone-100 hover:bg-stone-200 text-stone-600 p-2 rounded-full transition-all shadow-xs cursor-pointer"
          aria-label="Cerrar"
        >
          <X size={16} strokeWidth={2.5} />
        </button>

        {/* Encabezado Limpio */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-extrabold text-[#8c6756] uppercase tracking-widest font-display">
            PROMOCIÓN ESPECIAL
          </span>
        </div>

        {/* Detalles de la Promoción */}
        <h3 className="text-lg font-extrabold text-[#382320] mb-1 font-display tracking-tight leading-snug">
          {promoActual.nombre}
        </h3>

        <p className="text-stone-500 text-xs font-medium leading-relaxed mb-4 line-clamp-2">
          {promoActual.descripcion}
        </p>

        {/* Flechas de navegación si hay múltiples promociones */}
        {promociones.length > 1 && (
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={prevPromo}
              className="text-stone-500 hover:text-[#382320] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft size={16} /> Anterior
            </button>
            <span className="text-[10px] font-extrabold text-stone-400 font-mono">
              {currentIndex + 1} / {promociones.length}
            </span>
            <button 
              onClick={nextPromo}
              className="text-stone-500 hover:text-[#382320] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              Siguiente <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* Mensaje de Confirmación o Botón dinámico según autenticación */}
        {mensajeAplicado ? (
          <div className="p-3 bg-stone-100 border border-stone-200 text-[#382320] rounded-2xl flex items-center justify-center gap-2 text-xs font-extrabold animate-fade-in">
            <Check size={16} className="text-emerald-600" />
            <span>¡Descuento de {Number(promoActual.descuento_porcentaje).toFixed(0)}% activado!</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {/* Botón Principal: UTILIZADO (disabled), ¡APLICAR! o "INICIA SESIÓN PARA APLICAR DESCUENTO" */}
            {promoActual.is_applied ? (
              <button
                disabled
                className="w-full py-3 px-4 bg-stone-200/80 text-stone-500 font-extrabold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center border border-stone-300/60 cursor-not-allowed text-center"
              >
                <span>UTILIZADO</span>
              </button>
            ) : (
              <button
                onClick={handleBotonAccion}
                className="w-full py-3 px-4 bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center transition-all active:scale-95 cursor-pointer border border-[#4e362e] text-center"
              >
                <span>{usuario ? '¡APLICAR!' : 'INICIA SESIÓN PARA APLICAR DESCUENTO'}</span>
              </button>
            )}

            <button
              onClick={() => {
                onClose();
                navigate('/menu');
              }}
              className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-[#382320] font-extrabold text-xs rounded-2xl flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
            >
              <span>Explorar el Menú</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
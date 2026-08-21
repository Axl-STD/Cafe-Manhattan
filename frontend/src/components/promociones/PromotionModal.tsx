import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Percent, ArrowRight, ChevronLeft, ChevronRight, Calendar, Clock, Check, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';

interface PromoModalProps {
  promociones?: any[];
  isOpen: boolean;
  onClose: () => void;
}

export default function PromotionModal({ promociones = [], isOpen, onClose }: PromoModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mensajeAplicado, setMensajeAplicado] = useState(false);
  const navigate = useNavigate();
  const { aplicarPromocion, promocionAplicada } = useCart();

  if (!isOpen || promociones.length === 0) return null;

  const promoActual = promociones[currentIndex] || promociones[0];
  const yaAplicada = promocionAplicada?.id === promoActual.id;

  const nextPromo = () => {
    setMensajeAplicado(false);
    setCurrentIndex((prev) => (prev + 1) % promociones.length);
  };
  
  const prevPromo = () => {
    setMensajeAplicado(false);
    setCurrentIndex((prev) => (prev - 1 + promociones.length) % promociones.length);
  };

  const handleAplicarPromocion = () => {
    aplicarPromocion({
      id: promoActual.id,
      nombre: promoActual.nombre,
      descuento_porcentaje: Number(promoActual.descuento_porcentaje || 0)
    });

    setMensajeAplicado(true);
    setTimeout(() => {
      onClose();
      navigate('/menu');
    }, 1200);
  };

  const formatearRangoFechas = (inicioStr?: string, finStr?: string) => {
    if (!inicioStr && !finStr) return null;
    try {
      const inicio = inicioStr ? new Date(inicioStr) : null;
      const fin = finStr ? new Date(finStr) : null;

      const meses = [
        'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
        'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
      ];

      if (inicio && fin) {
        const diaIni = inicio.getDate();
        const mesIni = meses[inicio.getMonth()];
        const diaFin = fin.getDate();
        const mesFin = meses[fin.getMonth()];

        if (mesIni === mesFin) {
          return `Válido del ${diaIni} al ${diaFin} de ${mesIni}`;
        } else {
          return `Válido del ${diaIni} de ${mesIni} al ${diaFin} de ${mesFin}`;
        }
      } else if (inicio) {
        return `Válido desde el ${inicio.getDate()} de ${meses[inicio.getMonth()]}`;
      } else if (fin) {
        return `Válido hasta el ${fin.getDate()} de ${meses[fin.getMonth()]}`;
      }
    } catch {
      return null;
    }
    return null;
  };

  const rangoTexto = formatearRangoFechas(promoActual.fecha_inicio, promoActual.fecha_fin);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative border border-coffee-100/60 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón de cerrar */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full backdrop-blur-md transition-all shadow-md"
          aria-label="Cerrar"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        {/* Hero Banner de Porcentaje (Sin etiqueta 'PROMOCIÓN ESPECIAL') */}
        <div className="relative bg-gradient-to-br from-coffee-950 via-coffee-900 to-[#2A1A17] text-white p-8 pt-12 text-center overflow-hidden">
          {/* Luz de fondo sutil */}
          <div className="absolute -top-16 -left-16 w-44 h-44 bg-amber-500/15 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-coffee-500/25 rounded-full blur-2xl pointer-events-none"></div>

          {/* Gran número de descuento */}
          <div className="flex items-center justify-center gap-1.5 my-2">
            <span className="text-6xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-500 drop-shadow-lg">
              {Number(promoActual.descuento_porcentaje || 0).toFixed(0)}%
            </span>
            <div className="flex flex-col items-start leading-none text-amber-300 font-bold">
              <Percent size={24} className="mb-0.5 text-amber-400" strokeWidth={3} />
              <span className="text-xs uppercase tracking-widest text-white/90">OFF</span>
            </div>
          </div>

          <p className="text-[11px] text-amber-200/80 font-bold tracking-widest uppercase mt-2">
            Cafetería Manhattan
          </p>

          {/* Flechas de navegación (si hay múltiples promociones) */}
          {promociones.length > 1 && (
            <>
              <button 
                onClick={prevPromo}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full shadow transition-all border border-white/10"
                aria-label="Anterior"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={nextPromo}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full shadow transition-all border border-white/10"
                aria-label="Siguiente"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Detalles y Botón de Aplicar al Carrito */}
        <div className="p-8 bg-white text-center">
          <h3 className="text-2xl font-bold text-coffee-950 mb-2 font-display leading-tight">
            {promoActual.nombre}
          </h3>

          <p className="text-coffee-700 text-sm leading-relaxed mb-5 max-w-sm mx-auto">
            {promoActual.descripcion}
          </p>

          {/* Rango de vigencia */}
          {rangoTexto && (
            <div className="inline-flex items-center gap-2 bg-coffee-50/80 px-4 py-2 rounded-full text-xs font-semibold text-coffee-800 mb-6 border border-coffee-200/60 shadow-xs">
              <Clock size={14} className="text-coffee-600" />
              <span>{rangoTexto}</span>
            </div>
          )}

          {/* Alerta de confirmación al aplicar */}
          {mensajeAplicado ? (
            <div className="p-4 bg-green-50 border border-green-200 text-green-800 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold animate-fade-in mb-3">
              <Check size={20} className="text-green-600" />
              <span>¡Descuento de {Number(promoActual.descuento_porcentaje).toFixed(0)}% activado!</span>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Botón Principal: Agregar / Aplicar Descuento a mi Compra */}
              <button
                onClick={handleAplicarPromocion}
                className="w-full py-4 px-6 bg-[#4A352A] hover:bg-[#36221c] text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300 group"
              >
                <Tag size={18} className="text-amber-400" />
                <span>{yaAplicada ? 'Descuento ya aplicado' : 'Agregar descuento a mi compra'}</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  navigate('/menu');
                }}
                className="w-full py-3 px-6 bg-coffee-50 hover:bg-coffee-100 text-coffee-900 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all text-sm border border-coffee-200/60"
              >
                <span>Explorar el Menú</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* Indicadores de paginación */}
          {promociones.length > 1 && (
            <div className="flex justify-center gap-1.5 mt-6">
              {promociones.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setMensajeAplicado(false);
                    setCurrentIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-6 bg-coffee-800' : 'w-2 bg-coffee-200'}`}
                  aria-label={`Promoción ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
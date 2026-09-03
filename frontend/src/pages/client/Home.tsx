import { Link } from 'react-router-dom';
import { Truck, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../../api/axios';
import PromotionModal from '../../components/promociones/PromotionModal';

let promoHomeMostrada = false;

export default function Home() {
  const [promociones, setPromociones] = useState<any[]>([]);
  const [mostrarPromo, setMostrarPromo] = useState(false);

  useEffect(() => {
    if (!promoHomeMostrada) {
      api.get('/promociones').then(res => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const activas = res.data.filter((p: any) => {
            if (p.activo === false || p.activo === 0 || p.activo === '0') return false;
            const hoy = new Date();
            if (p.fecha_inicio && new Date(p.fecha_inicio) > hoy) return false;
            if (p.fecha_fin && new Date(p.fecha_fin) < hoy) return false;
            return true;
          });
          if (activas.length > 0) {
            setPromociones(activas);
            setMostrarPromo(true);
            promoHomeMostrada = true;
          }
        }
      }).catch(err => console.error("Error al obtener promociones:", err));
    }
  }, []);

  return (
    /* Imagen de fondo de pantalla completa + overlay crema suave */
    <div className="flex-grow relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden animate-fade-in">

      {/* Imagen de fondo extendida a pantalla completa */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
          alt="Café de Especialidad Manhattan"
          className="w-full h-full object-cover"
        />
        {/* Overlay suave crema/oscuro para mantener legibilidad con el estilo actual */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF6F0]/95 via-[#FAF6F0]/75 to-[#FAF6F0]/20"></div>
      </div>

      {/* Contenido sobre la imagen */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-16 py-20">
        <div className="max-w-2xl animate-slide-up">

          <h1 className="text-5xl sm:text-7xl md:text-8xl font-display font-extrabold text-[#382320] mb-6 leading-[1.05] tracking-tight drop-shadow-sm">
            Despierta tus <br/>
            <span className="text-[#8c6756]">sentidos.</span>
          </h1>

          <p className="text-stone-700 text-base sm:text-xl mb-10 leading-relaxed font-medium max-w-lg">
            Descubre el verdadero sabor del café de especialidad. Tostado con perfección, preparado con pasión en el corazón de la Ciudad de Guatemala.
          </p>

          {/* Botones de Acción Apple Glassmorphism */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/menu"
              className="bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-sm uppercase tracking-wider px-8 py-4 rounded-2xl shadow-md transition-all duration-300 flex items-center justify-center gap-2.5 active:scale-95 border border-[#4e362e]"
            >
              <Truck size={20} className="text-amber-400" />
              <span>¡Ordenar ahora!</span>
            </Link>

            <Link
              to="/historia"
              className="bg-white/70 backdrop-blur-2xl hover:bg-white text-[#382320] font-extrabold text-sm uppercase tracking-wider px-8 py-4 rounded-2xl border border-white/80 transition-all duration-300 flex items-center justify-center gap-2 shadow-sm active:scale-95"
            >
              <span>Nuestra Historia</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>

      {promociones.length > 0 && (
        <PromotionModal
          isOpen={mostrarPromo}
          onClose={() => setMostrarPromo(false)}
          promociones={promociones}
        />
      )}
    </div>
  );
}

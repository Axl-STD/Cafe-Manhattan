import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
        if (res.data.length > 0) {
          setPromociones(res.data);
          setMostrarPromo(true);
          promoHomeMostrada = true;
        }
      }).catch(err => console.error("Error al obtener promociones:", err));
    }
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero Section ajustado hacia arriba */}
      <section className="relative min-h-[calc(100vh-5rem)] flex items-start pt-12 sm:pt-20 md:pt-28 pb-16 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
            alt="Fondo Cafetería" 
            className="w-full h-full object-cover"
          />
          {/* Overlay mejorado: con un muy ligero desenfoque y un gradiente limpio para resaltar el texto */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent backdrop-blur-[2px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="max-w-2xl animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-tight drop-shadow-lg">
              Despierta tus <br/>
              {/* Tono dorado para combinar con el Logo */}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 drop-shadow-sm">sentidos.</span>
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-10 max-w-lg leading-relaxed drop-shadow-md">
              Descubre el verdadero sabor del café de especialidad. Tostado con perfección, preparado con pasión en el corazón de la ciudad.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                to="/menu" 
                className="bg-coffee-600 hover:bg-coffee-700 text-white font-bold text-lg px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group active:scale-95"
              >
                Explorar el Menú
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform text-amber-300" />
              </Link>
              <Link 
                to="/historia" 
                className="border-2 border-white/80 bg-white/10 hover:bg-white text-white hover:text-coffee-950 font-bold text-lg px-8 py-4 rounded-2xl backdrop-blur-md transition-all duration-300 flex items-center justify-center shadow-md active:scale-95"
              >
                Nuestra Historia
              </Link>
            </div>
          </div>
        </div>
      </section>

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

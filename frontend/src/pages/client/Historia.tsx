import { Coffee, Award, Users } from 'lucide-react';

export default function Historia() {
  return (
    <div className="flex-grow bg-cream">
      {/* Encabezado */}
      <div className="bg-coffee-950 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">Nuestra Historia</h1>
          <p className="text-coffee-200 max-w-2xl mx-auto text-lg">
            Una tradición que comenzó con un simple grano y un gran sueño.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Contenido Principal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-20 animate-slide-up">
          <div>
            <h2 className="text-3xl font-bold text-coffee-900 mb-6">El Comienzo de Todo</h2>
            <p className="text-coffee-700 mb-4 leading-relaxed text-lg">
              Fundada en el corazón de la ciudad, Cafe Manhattan nació de la pasión por el café de especialidad y el deseo de crear un espacio donde la comunidad pudiera reunirse, compartir ideas y disfrutar de una bebida excepcional.
            </p>
            <p className="text-coffee-700 leading-relaxed text-lg">
              Nuestros fundadores viajaron por las mejores fincas cafetaleras del país para seleccionar personalmente los granos que hoy servimos en cada taza. Desde nuestros humildes comienzos, hemos mantenido un compromiso inquebrantable con la calidad y la sostenibilidad.
            </p>
          </div>
          <div className="relative h-96 rounded-2xl overflow-hidden shadow-xl">
            <img 
              src="https://images.unsplash.com/photo-1521017432531-fbd92d768814?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="Interior de nuestra primera cafetería" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>

      </div>
    </div>
  );
}

import { Leaf, Droplet, Sun } from 'lucide-react';

export default function SobreElCafe() {
  return (
    <div className="flex-grow bg-cream">
      {/* Encabezado */}
      <div className="bg-coffee-950 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">Sobre Nuestro Café</h1>
          <p className="text-coffee-200 max-w-2xl mx-auto text-lg">
            Conoce el origen, el proceso y la pasión detrás de cada taza que servimos.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* El Viaje del Grano */}
        <div className="mb-20 animate-slide-up">
          <h2 className="text-3xl font-bold text-coffee-900 mb-12 text-center">El Viaje del Grano</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card p-8 text-center">
              <Leaf size={48} className="mx-auto text-green-600 mb-6" />
              <h3 className="text-xl font-bold text-coffee-900 mb-4">Cultivo Sostenible</h3>
              <p className="text-coffee-700">
                Nuestros granos provienen de fincas ubicadas a más de 1,500 metros sobre el nivel del mar, donde el clima perfecto y el suelo volcánico proporcionan el entorno ideal para el crecimiento del café de estricta altura.
              </p>
            </div>
            
            <div className="card p-8 text-center">
              <Sun size={48} className="mx-auto text-yellow-500 mb-6" />
              <h3 className="text-xl font-bold text-coffee-900 mb-4">Secado al Sol</h3>
              <p className="text-coffee-700">
                Empleamos métodos tradicionales de procesamiento. Los granos son secados al sol de manera natural en patios de concreto, lo que asegura un secado uniforme y resalta las notas dulces y frutales.
              </p>
            </div>
            
            <div className="card p-8 text-center">
              <Droplet size={48} className="mx-auto text-blue-500 mb-6" />
              <h3 className="text-xl font-bold text-coffee-900 mb-4">Extracción Perfecta</h3>
              <p className="text-coffee-700">
                El agua purificada, la temperatura precisa y nuestras máquinas de espresso de última generación garantizan una extracción perfecta, revelando el cuerpo y aroma característico de Cafe Manhattan.
              </p>
            </div>
          </div>
        </div>

        {/* Sección de Origen */}
        <div className="bg-coffee-900 rounded-3xl overflow-hidden shadow-xl flex flex-col md:flex-row">
          <div className="md:w-1/2 p-12 lg:p-16 flex flex-col justify-center">
            <h2 className="text-3xl font-bold text-white mb-6">Orígenes Únicos</h2>
            <p className="text-coffee-200 mb-6 leading-relaxed text-lg">
              Nos enorgullecemos de ofrecer mezclas exclusivas y orígenes únicos que cambian con las estaciones. Mantenemos una trazabilidad completa desde la planta hasta tu taza, asegurando que cada lote cumpla con nuestros rigurosos estándares de cata.
            </p>
            <p className="text-coffee-200 leading-relaxed text-lg">
              Al elegir Cafe Manhattan, no solo estás disfrutando de un café excepcional, sino que estás apoyando prácticas agrícolas sostenibles y comunidades productoras.
            </p>
          </div>
          <div className="md:w-1/2 min-h-[300px] relative">
            <img 
              src="https://images.unsplash.com/photo-1511920170033-f8396924c348?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Granos de café tostados" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>

      </div>
    </div>
  );
}

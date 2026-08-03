import { useState, useEffect } from 'react';
import { Star, ShieldCheck, Coffee, CakeSlice, CupSoda } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/* Interfaz para las recompensas disponibles */
interface Recompensa {
  id: number;
  titulo: string;
  descripcion: string;
  puntosRequeridos: number;
  Icono: any;
}

export default function Recompensas() {
  const [puntosAcumulados, setPuntosAcumulados] = useState<number>(0);
  const [recompensas, setRecompensas] = useState<Recompensa[]>([]);
  const { usuario } = useAuth(); // Estado real de sesión
  
  const isAuthenticated = !!usuario;

  /* Simulación de obtención de datos */
  useEffect(() => {
    if (isAuthenticated) {
      setPuntosAcumulados(350);
    }
    setRecompensas([
      { id: 1, titulo: 'Café Americano Gratis', descripcion: 'Canjea un café americano tamaño regular preparado al instante.', puntosRequeridos: 50, Icono: Coffee },
      { id: 2, titulo: 'Frappé de la Casa', descripcion: 'Cualquier frappé de nuestro menú completamente gratis.', puntosRequeridos: 100, Icono: CupSoda },
      { id: 3, titulo: 'Rebanada de Pastel', descripcion: 'Disfruta de cualquier pastel de nuestra vitrina sin costo.', puntosRequeridos: 150, Icono: CakeSlice },
    ]);
  }, [isAuthenticated]);

  return (
    <div className="flex-grow bg-cream">
      {/* Encabezado */}
      <div className="bg-coffee-950 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-coffee-900/50"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in">
          <Star size={56} className="mx-auto text-yellow-500 mb-6 drop-shadow-md" fill="currentColor" />
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 drop-shadow-lg">Programa de Recompensas</h1>
          <p className="text-coffee-200 max-w-2xl mx-auto text-lg drop-shadow-md">
            Gana 10 puntos por cada quetzal que gastes. Tus compras te acercan a deliciosos beneficios.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Resumen del Usuario */}
        {isAuthenticated ? (
          <div className="bg-white rounded-2xl shadow-sm border border-coffee-100 p-8 mb-16 max-w-3xl mx-auto text-center animate-slide-up relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Star size={120} />
            </div>
            <h2 className="text-2xl font-bold text-coffee-900 mb-2 relative z-10">Tus Puntos Actuales</h2>
            <div className="text-6xl font-display font-bold text-coffee-600 mb-4 relative z-10">{puntosAcumulados}</div>
            <p className="text-coffee-600 mb-6 relative z-10">
              ¡Estás muy cerca de tu próxima recompensa! Sigue acumulando.
            </p>
            <div className="w-full bg-coffee-100 rounded-full h-4 mb-2 overflow-hidden relative z-10">
              <div 
                className="bg-coffee-600 h-4 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min((puntosAcumulados / 500) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg border border-coffee-100 p-10 mb-16 max-w-3xl mx-auto text-center animate-fade-in bg-gradient-to-br from-white to-coffee-50">
            <ShieldCheck size={56} className="mx-auto text-coffee-600 mb-6 drop-shadow-sm" />
            <h2 className="text-3xl font-display font-bold text-coffee-950 mb-4">Únete y Gana</h2>
            <p className="text-coffee-700 mb-8 text-lg">Regístrate en nuestro programa de recompensas para acumular puntos y canjearlos por tus bebidas y postres favoritos.</p>
            <Link to="/registro" className="px-8 py-3.5 bg-coffee-800 text-white font-medium rounded-full hover:bg-coffee-900 transition-colors shadow-md hover:shadow-lg inline-block">
              Crear Cuenta Ahora
            </Link>
          </div>
        )}

        {/* Catálogo de Recompensas */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-coffee-900 mb-10 text-center">Recompensas Disponibles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recompensas.map((recompensa) => {
              const puedeCanjear = isAuthenticated && puntosAcumulados >= recompensa.puntosRequeridos;
              return (
                <div key={recompensa.id} className={`bg-white rounded-2xl p-8 border-2 transition-all duration-300 hover:-translate-y-1 ${puedeCanjear ? 'border-coffee-400 shadow-xl' : 'border-coffee-100 shadow-md opacity-90'}`}>
                  <div className="flex justify-between items-start mb-6">
                    <div className={`p-4 rounded-2xl ${puedeCanjear ? 'bg-coffee-100 text-coffee-800' : 'bg-gray-50 text-gray-400'}`}>
                      <recompensa.Icono size={32} strokeWidth={1.5} />
                    </div>
                    <span className="font-bold text-lg text-coffee-800 bg-coffee-50 px-4 py-1.5 rounded-full shadow-inner border border-coffee-100">
                      {recompensa.puntosRequeridos} pts
                    </span>
                  </div>
                  <h3 className="text-xl font-display font-bold text-coffee-950 mb-3">{recompensa.titulo}</h3>
                  <p className="text-coffee-600 text-sm mb-8 leading-relaxed h-10">{recompensa.descripcion}</p>
                  
                  <button 
                    disabled={!puedeCanjear}
                    className={`w-full py-3 rounded-xl font-medium transition-all ${
                      puedeCanjear 
                        ? 'bg-coffee-800 text-white hover:bg-coffee-900 shadow-md hover:shadow-lg active:scale-95' 
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {!isAuthenticated ? 'Inicia sesión para canjear' : (puedeCanjear ? 'Canjear Recompensa' : 'Puntos Insuficientes')}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

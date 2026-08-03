import { useAuth } from '../../context/AuthContext';
import { Mail, LogOut, Clock, MapPin, Star, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function Perfil() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [puntosUsuario, setPuntosUsuario] = useState(0);

  useEffect(() => {
    if (usuario) {
      api.get('/cliente/puntos')
        .then(res => setPuntosUsuario(res.data.puntos || 0))
        .catch(err => console.error("Error al cargar puntos:", err));
    }
  }, [usuario]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!usuario) return null;

  return (
    <div className="flex-grow py-16 px-4 sm:px-6 lg:px-8 relative min-h-screen flex flex-col justify-center bg-gradient-to-br from-[#1a1412] to-[#2A1A17]">
      
      <div className="max-w-5xl mx-auto w-full relative z-10 animate-fade-in my-8">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-12 text-center tracking-tight">
          Mi Cuenta
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Tarjeta de Info de Usuario */}
          <div className="md:col-span-1 bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8 text-center animate-slide-up flex flex-col items-center">
            
            <div className="mb-6 mt-4 text-[#D4AF37] opacity-90">
              <User size={64} strokeWidth={1} />
            </div>
            
            <h2 className="text-2xl font-display font-bold text-white mb-1">{usuario.nombre}</h2>
            
            <div className="flex items-center gap-2 text-[#D4AF37] font-medium mb-6 text-sm">
              <Star size={16} strokeWidth={1.5} />
              <span>{puntosUsuario} Puntos</span>
            </div>
            
            <div className="flex items-center justify-center gap-2 text-white/70 mb-8 text-sm w-full">
              <Mail size={16} strokeWidth={1.5} />
              <span className="truncate">{usuario.email}</span>
            </div>

            <div className="mt-auto w-full">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-white/80 hover:bg-white/10 hover:text-white transition-all duration-300"
              >
                <LogOut size={18} strokeWidth={1.5} />
                Cerrar Sesión
              </button>
            </div>
          </div>

          {/* Opciones Adicionales Premium */}
          <div className="md:col-span-2 space-y-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            
            <div 
              onClick={() => navigate('/mis-pedidos')}
              className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-xl border border-white/10 p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
            >
               <div className="text-white/70 group-hover:text-white transition-colors">
                 <Clock size={36} strokeWidth={1} />
               </div>
               <div className="flex-grow">
                 <h3 className="text-xl font-display font-medium text-white mb-2">Historial de Pedidos</h3>
                 <p className="text-white/60 text-sm leading-relaxed">Revisa tus compras anteriores, estado de pedidos activos y facturación.</p>
               </div>
            </div>

            <div 
              className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-xl border border-white/10 p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
            >
               <div className="text-white/70 group-hover:text-white transition-colors">
                 <MapPin size={36} strokeWidth={1} />
               </div>
               <div className="flex-grow">
                 <h3 className="text-xl font-display font-medium text-white mb-2">Direcciones de Envío</h3>
                 <p className="text-white/60 text-sm leading-relaxed">Administra, agrega o elimina las direcciones donde quieres recibir tus deliciosos pedidos.</p>
               </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

import { Outlet, Link, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Coffee, Menu as MenuIcon, X, MapPin, Phone, Mail, Bell } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import logo from '../assets/images/logo2.png';

export default function ClientLayout() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
  const { items } = useCart();
  const { usuario } = useAuth();
  
  const isAuthenticated = !!usuario;
  const cartItemCount = items.reduce((acc, item) => acc + item.cantidad, 0);

  const [pedidoActivo, setPedidoActivo] = useState<any>(null);
  const [prevEstado, setPrevEstado] = useState<string | null>(null);
  const [bellAnimado, setBellAnimado] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setMostrarNotificaciones(false);
      }
    };
    if (mostrarNotificaciones) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mostrarNotificaciones]);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchPedidos = async () => {
        try {
          const res = await api.get('/pedidos');
          const activo = res.data.find((p: any) => ['Pendiente', 'En preparación', 'En camino'].includes(p.estado));
          
          if (activo) {
            if (prevEstado && prevEstado !== activo.estado) {
              setBellAnimado(true);
              setTimeout(() => setBellAnimado(false), 3500);
            }
            setPrevEstado(activo.estado);
          }
          setPedidoActivo(activo || null);
        } catch (err) {
          console.error("Error al obtener pedidos activos:", err);
        }
      };
      fetchPedidos();
      const interval = setInterval(fetchPedidos, 4000);

      return () => clearInterval(interval);
    } else {
      setPedidoActivo(null);
    }
  }, [isAuthenticated, location.pathname, prevEstado]);

  const isActive = (path: string) => location.pathname === path;
  
  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Menú', path: '/menu' },
    { name: 'Recompensas', path: '/recompensas' },
    { name: 'Historia', path: '/historia' },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#FAF6F0] text-[#382320] relative overflow-x-hidden">
      {/* Fondo Global: Olas de Café Animadas */}
      <style>{`
        @keyframes globalWave1 {
          0%   { transform: translate3d(0, 0, 0); }
          50%  { transform: translate3d(-18%, -14px, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        @keyframes globalWave2 {
          0%   { transform: translate3d(-20%, -6px, 0); }
          50%  { transform: translate3d(0, 6px, 0); }
          100% { transform: translate3d(-20%, -6px, 0); }
        }
        .agy-wave1 { animation: globalWave1 16s ease-in-out infinite; will-change: transform; backface-visibility: hidden; }
        .agy-wave2 { animation: globalWave2 22s ease-in-out infinite; will-change: transform; backface-visibility: hidden; }
      `}</style>
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Luz ambiental superior */}
        <div className="absolute -top-32 -left-32 w-[34rem] h-[34rem] bg-[#8c6756]/10 rounded-full blur-[150px]"></div>
        <div className="absolute top-1/3 -right-32 w-[36rem] h-[36rem] bg-[#36221c]/5 rounded-full blur-[160px]"></div>
        {/* Olas de café en la parte baja, fijas */}
        <svg
          className="agy-wave1 absolute bottom-0 left-0 w-[210%] h-52 opacity-[0.13]"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path d="M0,40 C150,90 350,-20 500,40 C650,100 900,10 1200,50 L1200,120 L0,120 Z" fill="#382320" />
        </svg>
        <svg
          className="agy-wave2 absolute -bottom-4 left-0 w-[210%] h-44 opacity-[0.09]"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path d="M0,20 C200,-30 400,70 600,15 C800,-30 1000,50 1200,10 L1200,120 L0,120 Z" fill="#8c6756" />
        </svg>
        {/* Segunda capa de luz ambiental central */}
        <div className="absolute bottom-12 left-1/4 w-[32rem] h-[32rem] bg-amber-500/5 rounded-full blur-[140px]"></div>
      </div>

      {/* Header Estilo Apple Glassmorphism en Café Oscuro */}
      <header className="sticky top-0 z-50 bg-[#1e120f]/90 backdrop-blur-2xl border-b border-white/10 text-white shadow-xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center gap-3 hover:opacity-85 transition-opacity">
                <img src={logo} alt="Logo Manhattan" className="w-12 h-12 object-contain drop-shadow-md" />
                <span className="font-display font-bold text-2xl text-white tracking-tight">Cafetería Manhattan</span>
              </Link>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-8 items-center">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-bold transition-colors hover:text-white ${
                    isActive(link.path) ? 'text-amber-400 border-b-2 border-amber-400 py-2.5' : 'text-white/80 py-2.5'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  {pedidoActivo && (
                    <div className="relative">
                      <button 
                        type="button"
                        onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)} 
                        className="p-2 text-white/80 hover:text-white transition-colors relative cursor-pointer"
                        title="Notificaciones de pedido"
                      >
                        <Bell size={22} className={bellAnimado ? 'animate-bounce text-amber-400' : ''} />
                        <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border border-white animate-pulse"></span>
                      </button>

                      {/* Dropdown Notificaciones Estilo Light Glassmorphism */}
                      {mostrarNotificaciones && (
                        <div 
                          ref={notifRef}
                          className="absolute top-full right-0 mt-3 w-80 bg-white/85 backdrop-blur-2xl rounded-[2rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border border-white/90 p-5 animate-slide-up z-50 text-[#382320]"
                        >
                          <div className="flex justify-between items-center pb-3 border-b border-stone-200/80 mb-4">
                            <span className="font-extrabold text-sm text-[#382320] font-display">Notificación de Pedido</span>
                            <button onClick={() => setMostrarNotificaciones(false)} className="text-stone-400 hover:text-[#382320] bg-stone-100 hover:bg-stone-200 rounded-full p-1 transition-all cursor-pointer">
                              <X size={16} />
                            </button>
                          </div>
                          
                          <div className="flex items-start gap-3 bg-stone-50/90 p-4 rounded-2xl border border-stone-200/80 mb-5">
                            <div className="w-3 h-3 mt-1 bg-emerald-500 rounded-full animate-pulse flex-shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                            <div>
                              <p className="text-sm font-extrabold text-[#382320]">Pedido #{pedidoActivo.id} activo</p>
                              <p className="text-xs text-stone-600 mt-1 font-medium">
                                Estado actual: <span className="font-black text-[#8c6756] uppercase tracking-wider">{pedidoActivo.estado}</span>
                              </p>
                            </div>
                          </div>

                          <Link 
                            to="/mis-pedidos" 
                            onClick={() => setMostrarNotificaciones(false)} 
                            className="w-full block py-3 text-center bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-xs rounded-xl transition-all shadow-md active:scale-95 uppercase tracking-wider cursor-pointer border border-[#4e362e]"
                          >
                            Ver estado de pedidos
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                  <Link to="/perfil" className="p-2 text-white/80 hover:text-white transition-colors">
                    <User size={22} />
                  </Link>
                </>
              ) : (
                <Link to="/login" className="px-5 py-2.5 text-sm font-extrabold bg-[#8c6756] hover:bg-[#7a5948] text-white rounded-full transition-all border border-[#9d7a6a] shadow-md active:scale-95">
                  Iniciar Sesión
                </Link>
              )}
              <Link to="/carrito" className="p-2 text-white/80 hover:text-white transition-colors relative">
                <ShoppingBag size={22} />
                {cartItemCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-0.5 text-xs font-black leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-amber-500 rounded-full shadow-sm min-w-[20px] text-center">
                    {cartItemCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="flex md:hidden items-center space-x-4">
               {isAuthenticated && pedidoActivo && (
                 <Link to="/mis-pedidos" className="p-2 text-white/80 relative">
                    <Bell size={22} className={bellAnimado ? 'animate-bounce text-amber-400' : ''} />
                    <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border border-white animate-pulse"></span>
                 </Link>
               )}
               <Link to="/carrito" className="p-2 text-white/80 relative">
                <ShoppingBag size={22} />
                {cartItemCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-amber-600 rounded-full">
                    {cartItemCount}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white hover:text-white/80 focus:outline-none p-2"
              >
                {isMobileMenuOpen ? <X size={26} /> : <MenuIcon size={26} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#1a1716]/95 backdrop-blur-2xl border-t border-white/10 animate-slide-up shadow-xl text-white">
            <div className="px-4 pt-2 pb-6 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block px-3 py-3 rounded-xl text-base font-semibold text-white/90 hover:bg-white/10"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 flex flex-col gap-3">
                {isAuthenticated ? (
                  <Link to="/perfil" className="px-4 py-3 text-center border border-white/20 font-bold text-white rounded-xl" onClick={() => setIsMobileMenuOpen(false)}>
                    Mi Perfil
                  </Link>
                ) : (
                  <Link to="/login" className="px-4 py-3 text-center bg-white/15 text-white font-bold rounded-xl border border-white/20" onClick={() => setIsMobileMenuOpen(false)}>
                    Iniciar Sesión
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col relative">
        <Outlet />
      </main>

      {/* Footer 100% Transparente y Flotante sin barra de color */}
      {!isActive('/login') && !isActive('/registro') && (
        <footer className="py-6 z-10 bg-transparent border-none text-center text-xs sm:text-sm font-medium text-[#382320]/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p>&copy; {new Date().getFullYear()} Cafetería Manhattan. Todos los derechos reservados.</p>
          </div>
        </footer>
      )}
    </div>
  );
}

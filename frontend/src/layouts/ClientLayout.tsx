import { Outlet, Link, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Coffee, Menu as MenuIcon, X, MapPin, Phone, Mail, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';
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

  useEffect(() => {
    if (isAuthenticated) {
      const fetchPedidos = async () => {
        try {
          const pedidoStr = localStorage.getItem('pedidoSimulado');
          if (pedidoStr) {
             setPedidoActivo(JSON.parse(pedidoStr));
             return;
          }
          const res = await api.get('/pedidos');
          const activo = res.data.find((p: any) => ['Pendiente', 'En preparación', 'En camino'].includes(p.estado));
          setPedidoActivo(activo || null);
        } catch (err) {
          console.error("Error al obtener pedidos activos:", err);
        }
      };
      fetchPedidos();
      
      const interval = setInterval(fetchPedidos, 30000); // Refrescar cada 30 segundos
      return () => clearInterval(interval);
    } else {
      setPedidoActivo(null);
    }
  }, [isAuthenticated, location.pathname]);

  const isActive = (path: string) => location.pathname === path;
  
  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Menú', path: '/menu' },
    { name: 'Recompensas', path: '/recompensas' },
    { name: 'Historia', path: '/historia' },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-cream">
      {/* Header Color Café Más Claro */}
      <header className="sticky top-0 z-50 bg-[#36221c] border-b border-[#2A1A17] shadow-lg transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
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
                  className={`text-sm font-medium transition-colors hover:text-coffee-200 ${
                    isActive(link.path) ? 'text-coffee-300 border-b-2 border-coffee-300 py-2' : 'text-coffee-100 py-2'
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
                      <button onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)} className="p-2 text-coffee-100 hover:text-white transition-colors relative">
                        <Bell size={24} />
                        <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border border-[#36221c] animate-pulse"></span>
                      </button>
                      {/* Dropdown Notificaciones */}
                      {mostrarNotificaciones && (
                        <div className="absolute top-full right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 animate-fade-in z-50">
                          <div className="px-4 py-2 border-b border-gray-50 flex justify-between items-center">
                            <span className="font-bold text-coffee-900">Notificaciones</span>
                            <button onClick={() => setMostrarNotificaciones(false)} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
                          </div>
                          <div className="p-4">
                            <div className="flex gap-3">
                              <div className="w-2 h-2 mt-1.5 bg-green-500 rounded-full animate-pulse flex-shrink-0"></div>
                              <div>
                                <p className="text-sm font-bold text-coffee-900">Pedido #{pedidoActivo.id} en proceso</p>
                                <p className="text-xs text-coffee-600 mt-1">Estado: <span className="font-bold text-coffee-800">{pedidoActivo.estado}</span></p>
                                
                                {pedidoActivo.items && pedidoActivo.items.length > 0 && (
                                  <div className="mt-2 text-xs text-coffee-700 bg-coffee-50 p-2 rounded">
                                    <span className="font-bold">Productos:</span>
                                    <ul className="list-disc list-inside mt-1">
                                      {pedidoActivo.items.map((it:any, idx:number) => (
                                        <li key={idx} className="truncate">{it.cantidad}x {it.nombre}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                
                                <Link to="/perfil" onClick={() => setMostrarNotificaciones(false)} className="inline-block mt-2 text-xs font-bold text-coffee-500 hover:text-coffee-700 underline">Ver detalles en Perfil</Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <Link to="/perfil" className="p-2 text-coffee-100 hover:text-white transition-colors">
                    <User size={24} />
                  </Link>
                </>
              ) : (
                <Link to="/login" className="px-4 py-2 text-sm font-medium border border-[#8C6B5D] text-coffee-100 hover:bg-[#8C6B5D] hover:text-white rounded-full transition-colors">
                  Iniciar Sesión
                </Link>
              )}
              <Link to="/carrito" className="p-2 text-coffee-100 hover:text-white transition-colors relative">
                <ShoppingBag size={24} />
                {cartItemCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-coffee-500 rounded-full">
                    {cartItemCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="flex md:hidden items-center space-x-4">
               {isAuthenticated && pedidoActivo && (
                 <button onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)} className="p-2 text-coffee-100 relative">
                    <Bell size={24} />
                    <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border border-[#36221c] animate-pulse"></span>
                 </button>
               )}
               <Link to="/carrito" className="p-2 text-coffee-100 relative">
                <ShoppingBag size={24} />
                {cartItemCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-coffee-500 rounded-full">
                    {cartItemCount}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-coffee-100 hover:text-white focus:outline-none p-2"
              >
                {isMobileMenuOpen ? <X size={28} /> : <MenuIcon size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#36221c] border-t border-[#2A1A17] animate-slide-up">
            <div className="px-4 pt-2 pb-6 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="block px-3 py-3 rounded-md text-base font-medium text-coffee-100 hover:text-white hover:bg-[#2A1A17]"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 flex flex-col gap-3">
                {isAuthenticated ? (
                  <Link to="/perfil" className="px-4 py-3 text-center border border-[#8C6B5D] text-coffee-100 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>
                    Mi Perfil
                  </Link>
                ) : (
                  <Link to="/login" className="px-4 py-3 text-center bg-coffee-600 text-white rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>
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

      {/* Footer Minimalista (Oculto en Login y Registro) */}
      {!isActive('/login') && !isActive('/registro') && (
        <footer className={`py-6 z-10 transition-colors ${pedidoActivo ? 'pb-24' : ''} ${isActive('/') ? 'fixed bottom-0 w-full bg-transparent text-white/70' : 'bg-white text-coffee-900 border-t border-coffee-100'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} Cafetería Manhattan. Todos los derechos reservados.</p>
          </div>
        </footer>
      )}

      {/* Banner Global de Pedido Activo */}
      {pedidoActivo && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#36221c] text-white p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] border-t border-[#4a2e26] flex justify-center items-center gap-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.8)]"></div>
            <span className="font-bold text-sm sm:text-base">Tu pedido #{pedidoActivo.id} está:</span>
            <span className="bg-coffee-900 px-4 py-1.5 rounded-full text-[#D4AF37] font-bold text-sm tracking-wider uppercase border border-[#D4AF37]/30">
              {pedidoActivo.estado}
            </span>
          </div>
          <Link to="/mis-pedidos" className="ml-2 sm:ml-4 text-sm font-bold text-coffee-200 hover:text-white underline transition-colors">
            Ver detalles
          </Link>
        </div>
      )}
    </div>
  );
}

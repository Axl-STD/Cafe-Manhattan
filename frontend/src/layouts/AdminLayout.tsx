
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, ShoppingCart, Users, LogOut, Menu, Award, Search, Bell, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import logoSmall from "../assets/images/logo3.png";
import api from '../api/axios';

export default function AdminLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificacionesOpen, setNotificacionesOpen] = useState(false);
  const [pedidosRecientes, setPedidosRecientes] = useState<any[]>([]);
  const notificacionesRef = useRef<HTMLDivElement>(null);
  const { logout, usuario } = useAuth();
  
  useEffect(() => {
    // Cargar pedidos recientes
    const fetchPedidos = async () => {
      try {
        const { data } = await api.get('/admin/pedidos');
        // Filtrar pendientes y ordenar por fecha descendente
        const recientes = data.filter((p: any) => p.estado === 'Pendiente').slice(0, 5);
        setPedidosRecientes(recientes);
      } catch (err) {
        // Ignorar errores de carga de notificaciones de forma silenciosa
      }
    };
    if (usuario) fetchPedidos();

    // Click fuera para cerrar dropdown
    const handleClickOutside = (event: MouseEvent) => {
      if (notificacionesRef.current && !notificacionesRef.current.contains(event.target as Node)) {
        setNotificacionesOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [usuario]);

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Productos', path: '/admin/productos', icon: <Package size={20} /> },
    { name: 'Categorías', path: '/admin/categorias', icon: <Tags size={20} /> },
    { name: 'Pedidos', path: '/admin/pedidos', icon: <ShoppingCart size={20} /> },
    { name: 'Promo & Recompensas', path: '/admin/promociones-recompensas', icon: <Award size={20} /> },
    { name: 'Usuarios', path: '/admin/usuarios', icon: <Users size={20} /> },
  ];

  return (
    <div 
      className="flex h-screen font-sans relative overflow-hidden bg-cover bg-center text-white"
      style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1559525839-b184a4d698c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")' }}
    >
      {/* Overlay oscuro para legibilidad */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md"></div>

      {/* Sidebar Glassmorphism */}
      <aside className={`relative z-10 bg-white/5 backdrop-blur-2xl border-r border-white/10 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-72' : 'w-20'}`}>
        <div className="h-24 flex items-center justify-center border-b border-white/10 px-4 gap-3">
          <img 
            src={logoSmall} 
            alt="Logo Manhattan" 
            className={`transition-all duration-300 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] ${sidebarOpen ? 'h-12 w-12' : 'h-10 w-10'}`} 
          />
          {sidebarOpen && (
            <div className="flex flex-col animate-fade-in">
              <span className="font-bold text-lg tracking-wide leading-tight">{usuario?.nombre || 'Administrador'}</span>
              <span className="text-xs text-coffee-400 font-medium capitalize">{usuario?.rol || 'admin'}</span>
            </div>
          )}
        </div>
        
        <nav className="flex-1 px-4 py-8 space-y-3 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-white/10">
          {navItems.map((item) => {
            const isActive = location.pathname.includes(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3.5 rounded-2xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-coffee-600/80 text-white shadow-[0_0_20px_rgba(180,120,80,0.3)] border border-white/10' 
                    : 'text-white/60 hover:bg-white/10 hover:text-white border border-transparent'
                }`}
                title={!sidebarOpen ? item.name : undefined}
              >
                <div className="flex-shrink-0">{item.icon}</div>
                {sidebarOpen && <span className="ml-4 font-medium tracking-wide">{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={logout}
            className="flex items-center w-full px-4 py-3.5 rounded-2xl text-red-300/80 hover:bg-red-900/40 hover:text-red-200 transition-all duration-300 border border-transparent hover:border-red-500/20"
            title={!sidebarOpen ? "Cerrar Sesión" : undefined}
          >
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarOpen && <span className="ml-4 font-medium tracking-wide">Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar Glassmorphism */}
        <header className="h-20 bg-white/5 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 lg:px-10 z-10">
          <div className="flex items-center flex-1">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2.5 mr-6 text-white/70 hover:bg-white/10 rounded-xl transition-all duration-300 focus:outline-none border border-transparent hover:border-white/10"
            >
              <Menu size={24} />
            </button>
            <div className="max-w-md w-full relative hidden sm:block">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-white/40" />
              </div>
              <input
                className="block w-full pl-11 pr-4 py-2.5 bg-black/20 border border-white/10 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:bg-black/40 focus:ring-2 focus:ring-coffee-500/50 focus:border-white/20 sm:text-sm transition-all backdrop-blur-sm"
                placeholder="Buscar en el panel..."
                type="search"
              />
            </div>
          </div>
          <div className="flex items-center gap-6 relative" ref={notificacionesRef}>
            <button 
              onClick={() => setNotificacionesOpen(!notificacionesOpen)}
              className={`p-2.5 rounded-xl transition-all duration-300 border relative ${
                notificacionesOpen ? 'bg-white/20 text-white border-white/20' : 'text-white/70 hover:bg-white/10 border-transparent hover:border-white/10'
              }`}
            >
              <Bell size={20} />
              {pedidosRecientes.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-coffee-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(180,120,80,0.8)]"></span>
              )}
            </button>
            
            {/* Dropdown de notificaciones */}
            {notificacionesOpen && (
              <div className="absolute top-16 right-0 w-80 bg-[#1A1A1A]/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl py-2 z-50 animate-slide-up origin-top-right">
                <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center">
                  <h3 className="font-bold text-white">Notificaciones</h3>
                  {pedidosRecientes.length > 0 && (
                    <span className="text-xs bg-coffee-500/20 text-coffee-300 px-2 py-1 rounded-full font-medium">
                      {pedidosRecientes.length} nuevas
                    </span>
                  )}
                </div>
                
                <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                  {pedidosRecientes.length > 0 ? (
                    pedidosRecientes.map((pedido) => (
                      <Link 
                        key={pedido.id} 
                        to={`/admin/pedidos/${pedido.id}`}
                        onClick={() => setNotificacionesOpen(false)}
                        className="px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors flex flex-col gap-1"
                      >
                        <p className="text-sm text-white"><span className="font-semibold text-coffee-400">Nuevo pedido</span> de {pedido.cliente_nombre}</p>
                        <div className="flex justify-between items-center text-xs text-white/50">
                          <span>Hace unos momentos</span>
                          <span className="font-bold text-emerald-400">${Number(pedido.total).toFixed(2)}</span>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="px-4 py-8 text-center flex flex-col items-center justify-center gap-2">
                      <Bell size={24} className="text-white/20" />
                      <p className="text-sm text-white/50">No hay notificaciones nuevas</p>
                    </div>
                  )}
                </div>
                
                {pedidosRecientes.length > 0 && (
                  <div className="px-4 py-2 text-center border-t border-white/10">
                    <Link to="/admin/pedidos" onClick={() => setNotificacionesOpen(false)} className="text-xs text-coffee-400 hover:text-coffee-300 transition-colors font-medium">
                      Ver todos los pedidos
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Contenedor desplazable */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10 scrollbar-thin scrollbar-thumb-white/10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import {
  Award,
  Bell,
  ClipboardList,
  Coffee,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import logoSmall from '../assets/images/logo3.png';
import api from '../api/axios';

/* =========================================================
   TIPOS
========================================================= */

interface PedidoReciente {
  id: number;
  cliente?: string;
  cliente_nombre?: string;
  total: number | string;
  estado: string;
  created_at?: string;
}

interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
  permiso?: string;
}

/* =========================================================
   COMPONENTE
========================================================= */

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    logout,
    usuario,
    tienePermiso,
  } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notificacionesOpen, setNotificacionesOpen] = useState(false);
  const [indiceTitulo, setIndiceTitulo] = useState(0);
  const [animandoTitulo, setAnimandoTitulo] = useState(false);

  const [pedidosRecientes, setPedidosRecientes] =
    useState<PedidoReciente[]>([]);

  const notificacionesRef = useRef<HTMLDivElement>(null);

  /* =======================================================
     ROTACIÓN CONTINUA DE TÍTULO CADA 5 SEGUNDOS
  ======================================================= */

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimandoTitulo(true);
      setTimeout(() => {
        setIndiceTitulo((prev) => (prev === 0 ? 1 : 0));
        setAnimandoTitulo(false);
      }, 300);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const obtenerTituloModulo = (path: string) => {
    if (path.includes('/dashboard')) return 'Resumen de Operaciones';
    if (path.includes('/pedidos')) return 'Gestión de Pedidos';
    if (path.includes('/productos')) return 'Catálogo de Productos';
    if (path.includes('/categorias')) return 'Categorías de Productos';
    if (path.includes('/promociones')) return 'Promociones y Recompensas';
    if (path.includes('/usuarios')) return 'Gestión de Clientes';
    if (path.includes('/administradores')) return 'Gestión de Administradores';
    if (path.includes('/bitacora')) return 'Bitácora de Actividades';
    return 'Panel Administrativo';
  };

  /* =======================================================
     PEDIDOS RECIENTES
  ======================================================= */

  useEffect(() => {
    const fetchPedidos = async () => {
      if (!tienePermiso('ver_pedidos')) {
        setPedidosRecientes([]);
        return;
      }

      try {
        const { data } = await api.get('/admin/pedidos');

        const pedidos = Array.isArray(data)
          ? data
          : [];

        const recientes = pedidos
          .filter(
            (pedido: PedidoReciente) =>
              pedido.estado === 'Pendiente'
          )
          .slice(0, 5);

        setPedidosRecientes(recientes);
      } catch {
        setPedidosRecientes([]);
      }
    };

    if (usuario) {
      void fetchPedidos();
    }
  }, [usuario, tienePermiso]);

  /* =======================================================
     CERRAR NOTIFICACIONES AL HACER CLICK AFUERA
  ======================================================= */

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificacionesRef.current &&
        !notificacionesRef.current.contains(
          event.target as Node
        )
      ) {
        setNotificacionesOpen(false);
      }
    };

    document.addEventListener(
      'mousedown',
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      );
    };
  }, []);

  /* =======================================================
     CERRAR SIDEBAR MÓVIL Y CAMBIAR TÍTULO AL NAVEGAR
  ======================================================= */

  useEffect(() => {
    setMobileSidebarOpen(false);
    if (!mostrarBienvenida) {
      setAnimandoTitulo(true);
      const timer = setTimeout(() => {
        setAnimandoTitulo(false);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  /* =======================================================
     NAVEGACIÓN SEGÚN PERMISOS
  ======================================================= */

  const navItems: NavItem[] = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Pedidos',
      path: '/admin/pedidos',
      icon: ShoppingCart,
      permiso: 'ver_pedidos',
    },
    {
      name: 'Productos',
      path: '/admin/productos',
      icon: Package,
      permiso: 'ver_productos',
    },
    {
      name: 'Categorías',
      path: '/admin/categorias',
      icon: Tags,
      permiso: 'ver_productos',
    },
    {
      name: 'Promo & Recompensas',
      path: '/admin/promociones-recompensas',
      icon: Award,
      permiso: 'ver_promociones',
    },
    {
      name: 'Clientes',
      path: '/admin/usuarios',
      icon: Users,
      permiso: 'ver_usuarios',
    },
    {
      name: 'Administradores',
      path: '/admin/administradores',
      icon: ShieldCheck,
      permiso: 'gestionar_admins',
    },
    {
      name: 'Bitácora',
      path: '/admin/bitacora',
      icon: ClipboardList,
      permiso: 'ver_bitacora',
    },
  ];

  const navItemsVisibles = navItems.filter((item) => {
    if (!item.permiso) {
      return true;
    }

    return tienePermiso(item.permiso);
  });

  /* =======================================================
     HELPERS
  ======================================================= */

  const formatearMoneda = (
    valor: number | string
  ) => {
    const numero = Number(valor);

    if (Number.isNaN(numero)) {
      return 'Q0.00';
    }

    return `Q${numero.toFixed(2)}`;
  };

  const formatearFecha = (fecha?: string) => {
    if (!fecha) {
      return 'Nuevo pedido';
    }

    const parsed = new Date(fecha);

    if (Number.isNaN(parsed.getTime())) {
      return 'Nuevo pedido';
    }

    return parsed.toLocaleString('es-GT', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const obtenerNombreRol = () => {
    switch (usuario?.rol) {
      case 'pedidos':
        return 'Pedidos';

      case 'supervisor':
        return 'Supervisor';

      case 'administrador':
        return 'Administrador';

      default:
        return 'Panel administrativo';
    }
  };

  const cerrarSesion = () => {
    logout();
    navigate('/login', { replace: true });
  };

  /* =======================================================
     SIDEBAR
  ======================================================= */

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const mostrarExpandido = isMobile || sidebarOpen;

    return (
      <>
        {/* ENCABEZADO SIDEBAR */}

        <div
          className={`flex h-16 items-center border-b border-white/10 ${
            mostrarExpandido
              ? 'px-5'
              : 'justify-center px-3'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-transparent">
              <img
                src={logoSmall}
                alt="Logo Café Manhattan"
                className="h-full w-full object-contain"
                loading="eager"
                decoding="sync"
              />
            </div>

            {mostrarExpandido && (
              <div className="min-w-0">
                <p className="font-display text-sm font-bold leading-tight text-white">
                  Sistema de Gestión Cafetería Manhattan
                </p>
              </div>
            )}
          </div>
        </div>

        {/* NAVEGACIÓN */}

        <nav className="admin-scrollbar flex-1 overflow-y-auto px-3 py-6">
          <div className="space-y-1.5">
            {navItemsVisibles.map((item) => {
              const Icon = item.icon;

              const isActive =
                location.pathname === item.path ||
                location.pathname.startsWith(
                  `${item.path}/`
                );

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  title={
                    !mostrarExpandido
                      ? item.name
                      : undefined
                  }
                  className={`group flex min-h-12 items-center rounded-xl transition-all duration-200 ${
                    mostrarExpandido
                      ? 'px-3.5'
                      : 'justify-center px-3'
                  } ${
                    isActive
                      ? 'bg-white text-gray-950 shadow-sm'
                      : 'text-white/55 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon
                    size={19}
                    strokeWidth={1.8}
                    className={`flex-shrink-0 ${
                      isActive
                        ? 'text-coffee-600'
                        : 'text-white/45 group-hover:text-white/80'
                    }`}
                  />

                  {mostrarExpandido && (
                    <span className="ml-3 truncate text-sm font-medium">
                      {item.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* USUARIO */}

        {mostrarExpandido && usuario && (
          <div className="mx-3 mb-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white/10 font-display text-sm font-bold uppercase text-white">
                {usuario.nombre
                  ?.charAt(0)
                  .toUpperCase() || 'A'}
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white/90">
                  {usuario.nombre}
                </p>

                <p className="mt-0.5 truncate text-[11px] text-white/40">
                  {obtenerNombreRol()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CERRAR SESIÓN */}

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={cerrarSesion}
            title={
              !mostrarExpandido
                ? 'Cerrar sesión'
                : undefined
            }
            className={`group flex w-full min-h-12 items-center rounded-xl text-white/55 transition-all hover:bg-white/10 hover:text-white ${
              mostrarExpandido
                ? 'px-3.5'
                : 'justify-center px-3'
            }`}
          >
            <LogOut
              size={19}
              strokeWidth={1.8}
              className="flex-shrink-0 text-white/45 group-hover:text-white/80"
            />

            {mostrarExpandido && (
              <span className="ml-3 truncate text-sm font-medium">
                Cerrar sesión
              </span>
            )}
          </button>
        </div>
      </>
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F4F1] font-sans text-gray-900">
      {/* SIDEBAR ESCRITORIO */}

      <aside className="relative hidden w-[76px] flex-col bg-[#171717] lg:flex">
        <SidebarContent isMobile={false} />
      </aside>

      {/* OVERLAY MÓVIL */}

      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() =>
            setMobileSidebarOpen(false)
          }
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* SIDEBAR MÓVIL */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#171717] shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileSidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >
        <div className="absolute right-3 top-3 z-10">
          <button
            type="button"
            onClick={() =>
              setMobileSidebarOpen(false)
            }
            className="rounded-lg p-2 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        <SidebarContent isMobile={true} />
      </aside>

      {/* ÁREA PRINCIPAL */}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOPBAR */}

        <header className="relative z-30 flex h-16 flex-shrink-0 items-center justify-between border-b border-gray-200/80 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* MENÚ MÓVIL */}

            <button
              type="button"
              onClick={() =>
                setMobileSidebarOpen(true)
              }
              className="rounded-xl p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </button>

            {/* TÍTULO DINÁMICO CON TRANSICIÓN SUAVE */}

            <span
              className={`font-display text-lg font-bold text-gray-950 sm:text-2xl tracking-tight transition-all duration-300 ${
                animandoTitulo
                  ? 'opacity-0 -translate-y-1'
                  : 'opacity-100 translate-y-0'
              }`}
            >
              {indiceTitulo === 0
                ? 'Sistema de Gestión Cafetería Manhattan'
                : obtenerTituloModulo(location.pathname)}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* NOTIFICACIONES */}

            {tienePermiso('ver_pedidos') && (
              <div
                className="relative"
                ref={notificacionesRef}
              >
                <button
                  type="button"
                  onClick={() =>
                    setNotificacionesOpen(
                      (prev) => !prev
                    )
                  }
                  className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
                    notificacionesOpen
                      ? 'border-coffee-200 bg-coffee-50 text-coffee-700'
                      : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                  aria-label="Notificaciones"
                >
                  <Bell size={18} />

                  {pedidosRecientes.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-coffee-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {pedidosRecientes.length}
                    </span>
                  )}
                </button>

                {notificacionesOpen && (
                  <div className="absolute right-0 top-12 z-50 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl sm:w-96">
                    {/* CABECERA */}

                    <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                      <div>
                        <h3 className="font-display font-semibold text-gray-900">
                          Notificaciones
                        </h3>

                        <p className="mt-0.5 text-xs text-gray-500">
                          Pedidos pendientes recientes
                        </p>
                      </div>

                      {pedidosRecientes.length > 0 && (
                        <span className="rounded-full bg-coffee-50 px-2.5 py-1 text-xs font-semibold text-coffee-700">
                          {pedidosRecientes.length}
                        </span>
                      )}
                    </div>

                    {/* LISTA */}

                    <div className="admin-scrollbar max-h-80 overflow-y-auto">
                      {pedidosRecientes.length > 0 ? (
                        pedidosRecientes.map(
                          (pedido) => (
                            <Link
                              key={pedido.id}
                              to="/admin/pedidos"
                              onClick={() =>
                                setNotificacionesOpen(
                                  false
                                )
                              }
                              className="block border-b border-gray-100 px-5 py-4 transition-colors last:border-b-0 hover:bg-gray-50"
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-gray-900">
                                    Pedido #{pedido.id}
                                  </p>

                                  <p className="mt-1 truncate text-sm text-gray-500">
                                    {pedido.cliente_nombre ||
                                      pedido.cliente ||
                                      'Cliente'}
                                  </p>

                                  <p className="mt-1 text-xs text-gray-400">
                                    {formatearFecha(
                                      pedido.created_at
                                    )}
                                  </p>
                                </div>

                                <span className="flex-shrink-0 text-sm font-semibold text-coffee-700">
                                  {formatearMoneda(
                                    pedido.total
                                  )}
                                </span>
                              </div>
                            </Link>
                          )
                        )
                      ) : (
                        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                            <Bell size={19} />
                          </div>

                          <p className="text-sm font-medium text-gray-700">
                            Todo está al día
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            No hay pedidos pendientes nuevos.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* FOOTER */}

                    {pedidosRecientes.length > 0 && (
                      <div className="border-t border-gray-100 p-3">
                        <Link
                          to="/admin/pedidos"
                          onClick={() =>
                            setNotificacionesOpen(
                              false
                            )
                          }
                          className="block rounded-xl px-3 py-2.5 text-center text-sm font-medium text-coffee-700 transition-colors hover:bg-coffee-50"
                        >
                          Ver todos los pedidos
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* USUARIO AUTENTICADO */}

            <div className="flex items-center gap-3 border-l border-gray-200/80 pl-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-coffee-800 to-coffee-950 font-display text-sm font-bold uppercase text-white shadow-sm ring-2 ring-coffee-100/80">
                {usuario?.nombre
                  ?.charAt(0)
                  .toUpperCase() || 'A'}
              </div>

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-44 truncate text-sm font-bold leading-tight text-gray-900">
                  {usuario?.nombre || 'Usuario'}
                </p>

                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center rounded-full border border-coffee-200/60 bg-coffee-50 px-2 py-0.5 text-[10px] font-semibold text-coffee-800">
                    {obtenerNombreRol()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENIDO */}

        <main className="admin-scrollbar flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
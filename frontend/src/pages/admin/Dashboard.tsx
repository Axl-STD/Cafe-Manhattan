import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { Link, Navigate } from 'react-router-dom';

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

interface DashboardStats {
  pedidos_pendientes: number;
  pedidos_en_preparacion: number;
  pedidos_entregados: number;
  clientes_registrados: number;
  productos_disponibles: number;
}

interface StatCard {
  title: string;
  value: number;
  icon: ReactNode;
  iconClass: string;
}

export default function AdminDashboard() {
  const {
    usuario,
    tienePermiso,
  } = useAuth();

  // Si el usuario tiene el rol 'pedidos' o no tiene permiso de ver dashboard, redirigir al módulo de pedidos
  if (usuario?.rol === 'pedidos' || !tienePermiso('ver_dashboard')) {
    return <Navigate to="/admin/pedidos" replace />;
  }

  const [stats, setStats] =
    useState<DashboardStats | null>(
      null
    );

  const [pedidosMes, setPedidosMes] = useState<any[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState('');

  const puedeVerPedidos =
    tienePermiso('ver_pedidos');

  const puedeVerProductos =
    tienePermiso('ver_productos');

  const puedeVerUsuarios =
    tienePermiso('ver_usuarios');

  const cargarDashboard =
    async () => {
      try {
        setCargando(true);
        setError('');

        const promises: Promise<any>[] = [api.get('/admin/dashboard')];
        if (puedeVerPedidos) {
          promises.push(api.get('/admin/pedidos'));
        }

        const res = await Promise.allSettled(promises);

        if (res[0].status === 'fulfilled') {
          setStats(res[0].value.data);
        } else {
          throw res[0].reason;
        }

        if (res[1] && res[1].status === 'fulfilled' && Array.isArray(res[1].value.data)) {
          setPedidosMes(res[1].value.data);
        }
      } catch (err: any) {
        console.error(
          'Error cargando dashboard:',
          err
        );

        setError(
          err.response?.data?.error ||
            'No se pudieron cargar las estadísticas del dashboard.'
        );
      } finally {
        setCargando(false);
      }
    };

  const cargarDashboardSilencioso = async () => {
    try {
      const promises: Promise<any>[] = [api.get('/admin/dashboard')];
      if (puedeVerPedidos) {
        promises.push(api.get('/admin/pedidos'));
      }
      const res = await Promise.allSettled(promises);
      if (res[0].status === 'fulfilled') {
        setStats(res[0].value.data);
      }
      if (res[1] && res[1].status === 'fulfilled' && Array.isArray(res[1].value.data)) {
        setPedidosMes(res[1].value.data);
      }
    } catch (e) {
      console.error('Error actualizando dashboard silenciosamente:', e);
    }
  };

  useEffect(() => {
    void cargarDashboard();

    const interval = setInterval(() => {
      void cargarDashboardSilencioso();
    }, 8000);

    const handleNuevoPedido = () => {
      void cargarDashboardSilencioso();
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'manhattan_nuevo_pedido_ts') {
        void cargarDashboardSilencioso();
      }
    };

    window.addEventListener('nuevo_pedido_realizado', handleNuevoPedido);
    window.addEventListener('nuevo_pedido', handleNuevoPedido);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener('nuevo_pedido_realizado', handleNuevoPedido);
      window.removeEventListener('nuevo_pedido', handleNuevoPedido);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [puedeVerPedidos]);

  const pendientes =
    stats?.pedidos_pendientes ??
    0;

  const preparando =
    stats?.pedidos_en_preparacion ??
    0;

  const entregados =
    stats?.pedidos_entregados ??
    0;

  const requierenAtencion =
    pendientes + preparando;

  /*
   * Las tarjetas se construyen según
   * los permisos del usuario.
   *
   * De esta forma evitamos mostrar
   * información administrativa que
   * no corresponde con su función.
   */
  const statCards =
    useMemo<StatCard[]>(() => {
      const cards: StatCard[] =
        [];

      if (puedeVerPedidos) {
        cards.push({
          title:
            'Pedidos pendientes',

          value:
            stats?.pedidos_pendientes ??
            0,

          icon: (
            <ShoppingCart
              size={19}
              strokeWidth={1.9}
            />
          ),

          iconClass:
            'bg-amber-50 text-amber-600',
        });

        cards.push({
          title:
            'En preparación',

          value:
            stats?.pedidos_en_preparacion ??
            0,

          icon: (
            <Clock3
              size={19}
              strokeWidth={1.9}
            />
          ),

          iconClass:
            'bg-blue-50 text-blue-600',
        });
      }

      if (puedeVerUsuarios) {
        cards.push({
          title: 'Clientes',

          value:
            stats?.clientes_registrados ??
            0,

          icon: (
            <Users
              size={19}
              strokeWidth={1.9}
            />
          ),

          iconClass:
            'bg-emerald-50 text-emerald-600',
        });
      }

      if (puedeVerProductos) {
        cards.push({
          title:
            'Productos activos',

          value:
            stats?.productos_disponibles ??
            0,

          icon: (
            <Package
              size={19}
              strokeWidth={1.9}
            />
          ),

          iconClass:
            'bg-coffee-50 text-coffee-700',
        });
      }

      /*
       * El rol Pedidos no tiene acceso
       * a clientes ni productos.
       *
       * Usamos entregados como tercera
       * métrica útil para su operación.
       */
      if (
        usuario?.rol ===
        'pedidos'
      ) {
        cards.push({
          title:
            'Pedidos entregados',

          value:
            stats?.pedidos_entregados ??
            0,

          icon: (
            <CheckCircle2
              size={19}
              strokeWidth={1.9}
            />
          ),

          iconClass:
            'bg-emerald-50 text-emerald-600',
        });
      }

      return cards;
    }, [
      stats,
      usuario?.rol,
      puedeVerPedidos,
      puedeVerProductos,
      puedeVerUsuarios,
    ]);

  const estadisticasMes = useMemo(() => {
    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = ahora.getMonth();
    const diasEnMes = new Date(anio, mes + 1, 0).getDate();

    const conteoPorDia: Record<number, number> = {};
    for (let i = 1; i <= diasEnMes; i++) {
      conteoPorDia[i] = 0;
    }

    pedidosMes.forEach((p) => {
      if (!p.created_at) return;
      const f = new Date(p.created_at);
      if (f.getFullYear() === anio && f.getMonth() === mes) {
        const dia = f.getDate();
        conteoPorDia[dia] = (conteoPorDia[dia] || 0) + 1;
      }
    });

    const datos = Object.entries(conteoPorDia).map(([dia, cantidad]) => ({
      dia: Number(dia),
      cantidad,
    }));

    const maxCantidad = Math.max(...datos.map((d) => d.cantidad), 1);
    const totalMes = datos.reduce((acc, curr) => acc + curr.cantidad, 0);
    const diaPeak = datos.reduce(
      (max, curr) => (curr.cantidad > max.cantidad ? curr : max),
      datos[0] || { dia: 1, cantidad: 0 }
    );

    const promedioDiario = Math.round(totalMes / Math.max(1, ahora.getDate()));

    const nombreMes = ahora.toLocaleDateString('es-GT', {
      month: 'long',
      year: 'numeric',
    });

    return {
      diasEnMes,
      datos,
      maxCantidad,
      totalMes,
      diaPeak,
      promedioDiario,
      nombreMes,
    };
  }, [pedidosMes]);

  /* =======================================================
     CARGANDO
  ======================================================= */

  if (cargando) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-64 animate-pulse rounded-lg bg-gray-200" />

          <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-gray-200" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map(
            (item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl border border-gray-200 bg-white"
              />
            )
          )}
        </div>

        <div className="h-32 animate-pulse rounded-2xl border border-gray-200 bg-white" />
      </div>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="admin-page-title">
            Resumen de Operaciones
          </h1>

          <p className="admin-page-description">
            Información esencial
            para administrar la
            operación del día.
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 flex-shrink-0 text-red-600"
              />

              <div>
                <p className="font-semibold text-red-800">
                  No fue posible
                  cargar el dashboard
                </p>

                <p className="mt-1 text-sm text-red-600">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                void cargarDashboard()
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              <RefreshCw
                size={16}
              />

              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* =======================================================
     DASHBOARD
  ======================================================= */

  return (
    <div className="space-y-6 animate-fade-in">
      {/* MÉTRICAS */}

      {statCards.length > 0 && (
        <section
          className={`grid gap-4 ${
            statCards.length === 1
              ? 'grid-cols-1'
              : statCards.length === 2
                ? 'grid-cols-1 sm:grid-cols-2'
                : statCards.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-2 xl:grid-cols-4'
          }`}
        >
          {statCards.map(
            (stat, idx) => {
              const esPrimero = idx === 0;
              return (
                <div
                  key={stat.title}
                  className={`group relative overflow-hidden rounded-3xl p-5 transition-all shadow-sm ${
                    esPrimero
                      ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
                      : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                        esPrimero
                          ? 'bg-white/10 text-white'
                          : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
                      }`}
                    >
                      {stat.icon}
                    </div>

                    <span
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        esPrimero ? 'text-coffee-300' : 'text-gray-400'
                      }`}
                    >
                      {stat.title}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <p
                      className={`font-display text-3xl font-bold tracking-tight ${
                        esPrimero ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            }
          )}
        </section>
      )}

      {/* ESTADÍSTICA DE PEDIDOS POR DÍA EN EL MES */}

      {puedeVerPedidos && (
        <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coffee-50 text-coffee-800 border border-coffee-100/60">
                  <TrendingUp size={18} />
                </div>

                <h2 className="text-lg font-bold text-gray-950">
                  Pedidos durante el mes de {estadisticasMes.nombreMes}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center rounded-xl border border-coffee-200/80 bg-coffee-50/70 px-3.5 py-1.5 font-semibold text-coffee-900">
                Total del mes:&nbsp;<strong className="font-bold text-coffee-950">{estadisticasMes.totalMes} pedidos</strong>
              </span>

              <span className="inline-flex items-center rounded-xl border border-gray-200/80 bg-stone-50 px-3 py-1.5 font-medium text-gray-700">
                Promedio:&nbsp;<strong className="font-semibold text-gray-900">{estadisticasMes.promedioDiario} pedidos/día</strong>
              </span>

              <span className="inline-flex items-center rounded-xl border border-gray-200/80 bg-stone-50 px-3 py-1.5 font-medium text-gray-700">
                Día pico:&nbsp;<strong className="font-semibold text-gray-900">Día {estadisticasMes.diaPeak.dia} ({estadisticasMes.diaPeak.cantidad} {estadisticasMes.diaPeak.cantidad === 1 ? 'pedido' : 'pedidos'})</strong>
              </span>
            </div>
          </div>

          {/* GRÁFICA DE BARRAS */}

          <div className="relative pt-6 pb-2">
            <div className="flex items-end justify-between gap-1 sm:gap-2 h-44 border-b border-gray-100 px-1">
              {estadisticasMes.datos.map((item) => {
                const pct = Math.max(
                  6,
                  (item.cantidad / estadisticasMes.maxCantidad) * 100
                );

                return (
                  <div
                    key={item.dia}
                    className="group relative flex flex-1 flex-col items-center h-full justify-end cursor-pointer"
                  >
                    {/* TOOLTIP */}

                    <div className="pointer-events-none absolute -top-10 opacity-0 transition-all group-hover:opacity-100 group-hover:-top-12 z-30 whitespace-nowrap rounded-xl bg-gray-950 px-3 py-1.5 text-xs font-semibold text-white shadow-2xl">
                      Día {item.dia}: {item.cantidad}{' '}
                      {item.cantidad === 1 ? 'pedido' : 'pedidos'}
                    </div>

                    {/* BARRA */}

                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full max-w-[20px] sm:max-w-[26px] rounded-t-lg transition-all duration-200 ${
                        item.cantidad > 0
                          ? 'bg-coffee-900 hover:bg-coffee-700'
                          : 'bg-stone-100 hover:bg-stone-200/80'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* ETIQUETAS DE DÍAS */}

            <div className="flex items-center justify-between gap-1 sm:gap-2 mt-3 px-1 text-[10px] font-semibold text-gray-400">
              {estadisticasMes.datos.map((item) => (
                <span
                  key={item.dia}
                  className={`flex-1 text-center ${
                    item.dia === new Date().getDate()
                      ? 'font-bold text-coffee-900'
                      : ''
                  }`}
                >
                  {item.dia}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* OPERACIÓN DE PEDIDOS */}

      {puedeVerPedidos && (
        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${
                  requierenAtencion >
                  0
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                <ShoppingCart
                  size={21}
                />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Pedidos en
                  operación
                </h2>

                {requierenAtencion >
                0 ? (
                  <>
                    <p className="mt-1 text-sm text-gray-500">
                      Hay{' '}
                      <strong className="font-semibold text-gray-800">
                        {
                          requierenAtencion
                        }
                      </strong>{' '}
                      {requierenAtencion ===
                      1
                        ? 'pedido que requiere'
                        : 'pedidos que requieren'}{' '}
                      seguimiento.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                        {
                          pendientes
                        }{' '}
                        pendientes
                      </span>

                      <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                        {
                          preparando
                        }{' '}
                        preparando
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">
                    No hay pedidos
                    pendientes ni en
                    preparación.
                  </p>
                )}
              </div>
            </div>

            <Link
              to="/admin/pedidos"
              className="inline-flex flex-shrink-0 items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-coffee-700"
            >
              Gestionar pedidos

              <ArrowRight
                size={15}
              />
            </Link>
          </div>
        </section>
      )}

      {/* ACCESO RÁPIDO PARA SUPERVISOR / ADMIN */}

      {puedeVerProductos &&
        !puedeVerPedidos && (
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-coffee-50 text-coffee-700">
                  <Package
                    size={21}
                  />
                </div>

                <div>
                  <h2 className="font-semibold text-gray-900">
                    Catálogo de
                    productos
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Consulta productos
                    e inventario
                    disponible.
                  </p>
                </div>
              </div>

              <Link
                to="/admin/productos"
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-coffee-700"
              >
                Ver productos

                <ArrowRight
                  size={15}
                />
              </Link>
            </div>
          </section>
        )}

      {/* RESUMEN DISCRETO */}

      {usuario?.rol ===
        'administrador' && (
        <div className="flex flex-wrap gap-x-6 gap-y-2 px-1 text-xs text-gray-400">
          <span>
            Entregados:{' '}
            <strong className="font-semibold text-gray-600">
              {entregados}
            </strong>
          </span>

          <span>
            Clientes:{' '}
            <strong className="font-semibold text-gray-600">
              {stats?.clientes_registrados ??
                0}
            </strong>
          </span>

          <span>
            Productos activos:{' '}
            <strong className="font-semibold text-gray-600">
              {stats?.productos_disponibles ??
                0}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
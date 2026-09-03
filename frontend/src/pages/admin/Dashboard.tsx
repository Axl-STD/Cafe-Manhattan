import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { Link } from 'react-router-dom';

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  ShoppingCart,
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

  const [stats, setStats] =
    useState<DashboardStats | null>(
      null
    );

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

        const { data } =
          await api.get(
            '/admin/dashboard'
          );

        setStats(data);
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

  useEffect(() => {
    void cargarDashboard();
  }, []);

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
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Panel administrativo
          </p>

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
    <div className="space-y-6">
      {/* ENCABEZADO */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Panel administrativo
          </p>

          <h1 className="admin-page-title">
            Resumen de Operaciones
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            void cargarDashboard()
          }
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900 cursor-pointer"
        >
          <RefreshCw
            size={16}
          />

          Actualizar
        </button>
      </div>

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
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Users,
} from 'lucide-react';

import api from '../../api/axios';

interface DashboardStats {
  pedidos_pendientes: number;
  pedidos_en_preparacion: number;
  pedidos_entregados: number;
  clientes_registrados: number;
  productos_disponibles: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarDashboard = async () => {
    try {
      setCargando(true);
      setError('');

      const { data } = await api.get('/admin/dashboard');

      setStats(data);
    } catch (err) {
      console.error('Error cargando dashboard:', err);

      setError(
        'No se pudieron cargar las estadísticas del dashboard.'
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  const statCards = [
    {
      title: 'Pedidos pendientes',
      value: stats?.pedidos_pendientes ?? 0,
      description: 'Requieren atención',
      icon: ShoppingCart,
      iconClass: 'bg-orange-50 text-orange-600',
      dotClass: 'bg-orange-500',
    },
    {
      title: 'En preparación',
      value: stats?.pedidos_en_preparacion ?? 0,
      description: 'Actualmente en cocina',
      icon: Clock3,
      iconClass: 'bg-blue-50 text-blue-600',
      dotClass: 'bg-blue-500',
    },
    {
      title: 'Clientes registrados',
      value: stats?.clientes_registrados ?? 0,
      description: 'Usuarios de la plataforma',
      icon: Users,
      iconClass: 'bg-emerald-50 text-emerald-600',
      dotClass: 'bg-emerald-500',
    },
    {
      title: 'Productos activos',
      value: stats?.productos_disponibles ?? 0,
      description: 'Disponibles en el menú',
      icon: Package,
      iconClass: 'bg-coffee-50 text-coffee-700',
      dotClass: 'bg-coffee-500',
    },
  ];

  if (cargando) {
    return (
      <div className="space-y-8">
        <div>
          <div className="h-8 w-64 animate-pulse rounded-lg bg-gray-200" />
          <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-gray-200" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl border border-gray-200 bg-white xl:col-span-2" />
          <div className="h-72 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="admin-page-title">
            Resumen de Operaciones
          </h1>

          <p className="admin-page-description">
            Información general del funcionamiento de Café Manhattan.
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertCircle size={20} />
              </div>

              <div>
                <p className="font-semibold text-red-800">
                  No fue posible cargar el dashboard
                </p>

                <p className="mt-1 text-sm text-red-600">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={cargarDashboard}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              <RefreshCw size={16} />
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalPedidos =
    (stats?.pedidos_pendientes ?? 0) +
    (stats?.pedidos_en_preparacion ?? 0) +
    (stats?.pedidos_entregados ?? 0);

  const pedidosPendientes = stats?.pedidos_pendientes ?? 0;
  const pedidosPreparacion = stats?.pedidos_en_preparacion ?? 0;
  const pedidosEntregados = stats?.pedidos_entregados ?? 0;

  const porcentaje = (cantidad: number) => {
    if (totalPedidos === 0) {
      return 0;
    }

    return Math.round((cantidad / totalPedidos) * 100);
  };

  const actividadPedidos = [
    {
      label: 'Pendientes',
      value: pedidosPendientes,
      percentage: porcentaje(pedidosPendientes),
      barClass: 'bg-orange-500',
      badgeClass: 'bg-orange-50 text-orange-700',
    },
    {
      label: 'En preparación',
      value: pedidosPreparacion,
      percentage: porcentaje(pedidosPreparacion),
      barClass: 'bg-blue-500',
      badgeClass: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Entregados',
      value: pedidosEntregados,
      percentage: porcentaje(pedidosEntregados),
      barClass: 'bg-emerald-500',
      badgeClass: 'bg-emerald-50 text-emerald-700',
    },
  ];

  const accesosRapidos = [
    {
      title: 'Gestionar pedidos',
      description: 'Revisar y actualizar órdenes',
      path: '/admin/pedidos',
      icon: ShoppingBag,
    },
    {
      title: 'Gestionar productos',
      description: 'Administrar menú y disponibilidad',
      path: '/admin/productos',
      icon: Package,
    },
    {
      title: 'Administrar clientes',
      description: 'Consultar usuarios registrados',
      path: '/admin/usuarios',
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Panel administrativo
          </p>

          <h1 className="admin-page-title">
            Resumen de Operaciones
          </h1>

          <p className="admin-page-description">
            Información general del funcionamiento de Café Manhattan.
          </p>
        </div>

        <Link
          to="/admin/pedidos"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:border-coffee-200 hover:bg-coffee-50 hover:text-coffee-700"
        >
          Ver pedidos
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Estadísticas */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconClass}`}
                >
                  <Icon size={21} strokeWidth={1.9} />
                </div>

                <span
                  className={`mt-1 h-2 w-2 rounded-full ${stat.dotClass}`}
                />
              </div>

              <div className="mt-6">
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <p className="mt-1 font-display text-3xl font-bold tracking-tight text-gray-950">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  {stat.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Información principal */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Actividad de pedidos */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex flex-col gap-2 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Actividad de pedidos
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Distribución actual de las órdenes registradas.
              </p>
            </div>

            <div className="mt-2 flex items-center gap-2 sm:mt-0">
              <CheckCircle2
                size={17}
                className="text-emerald-500"
              />

              <span className="text-sm font-medium text-gray-500">
                {totalPedidos} pedidos
              </span>
            </div>
          </div>

          <div className="space-y-7 p-6">
            {actividadPedidos.map((item) => (
              <div key={item.label}>
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">
                      {item.label}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.badgeClass}`}
                    >
                      {item.value}
                    </span>
                  </div>

                  <span className="text-xs font-medium text-gray-400">
                    {item.percentage}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.barClass}`}
                    style={{
                      width: `${item.percentage}%`,
                    }}
                  />
                </div>
              </div>
            ))}

            {totalPedidos === 0 && (
              <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-500">
                Todavía no hay pedidos registrados para mostrar actividad.
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 px-6 py-4">
            <Link
              to="/admin/pedidos"
              className="inline-flex items-center gap-2 text-sm font-semibold text-coffee-700 transition-colors hover:text-coffee-800"
            >
              Administrar pedidos
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Accesos rápidos */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-semibold text-gray-900">
              Accesos rápidos
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Módulos de uso frecuente.
            </p>
          </div>

          <div className="p-3">
            {accesosRapidos.map((acceso) => {
              const Icon = acceso.icon;

              return (
                <Link
                  key={acceso.path}
                  to={acceso.path}
                  className="group flex items-center gap-4 rounded-xl p-3.5 transition-colors hover:bg-gray-50"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors group-hover:bg-coffee-50 group-hover:text-coffee-700">
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-800">
                      {acceso.title}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-gray-400">
                      {acceso.description}
                    </p>
                  </div>

                  <ArrowRight
                    size={16}
                    className="flex-shrink-0 text-gray-300 transition-all group-hover:translate-x-0.5 group-hover:text-coffee-600"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Resumen inferior */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Users size={21} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Comunidad registrada
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-900">
              {stats?.clientes_registrados ?? 0} clientes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-coffee-50 text-coffee-700">
            <Package size={21} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Oferta disponible
            </p>

            <p className="mt-1 text-lg font-semibold text-gray-900">
              {stats?.productos_disponibles ?? 0} productos activos
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
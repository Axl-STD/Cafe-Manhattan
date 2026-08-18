import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock3,
  Package,
  RefreshCw,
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
  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] = useState('');

  const cargarDashboard = async () => {
    try {
      setCargando(true);
      setError('');

      const { data } = await api.get(
        '/admin/dashboard'
      );

      setStats(data);
    } catch (err) {
      console.error(
        'Error cargando dashboard:',
        err
      );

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

  if (cargando) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-64 animate-pulse rounded-lg bg-gray-200" />
          <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-gray-200" />
        </div>

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>

        <div className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white" />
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
            Estado general de Café Manhattan.
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 text-red-600"
              />

              <div>
                <p className="font-semibold text-red-800">
                  No fue posible cargar el
                  dashboard
                </p>

                <p className="mt-1 text-sm text-red-600">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={cargarDashboard}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              <RefreshCw size={16} />
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendientes =
    stats?.pedidos_pendientes ?? 0;

  const preparando =
    stats?.pedidos_en_preparacion ?? 0;

  const requierenAtencion =
    pendientes + preparando;

  const statCards = [
    {
      title: 'Pedidos pendientes',
      value: pendientes,
      icon: ShoppingCart,
      iconClass:
        'bg-amber-50 text-amber-600',
    },
    {
      title: 'En preparación',
      value: preparando,
      icon: Clock3,
      iconClass:
        'bg-blue-50 text-blue-600',
    },
    {
      title: 'Clientes',
      value:
        stats?.clientes_registrados ?? 0,
      icon: Users,
      iconClass:
        'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Productos activos',
      value:
        stats?.productos_disponibles ?? 0,
      icon: Package,
      iconClass:
        'bg-coffee-50 text-coffee-700',
    },
  ];

  return (
    <div className="space-y-6">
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
            Información esencial para administrar
            la operación del día.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarDashboard}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <RefreshCw size={16} />
          Actualizar
        </button>
      </div>

      {/* Métricas principales */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconClass}`}
              >
                <Icon
                  size={19}
                  strokeWidth={1.9}
                />
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {stat.title}
              </p>

              <p className="mt-1 font-display text-3xl font-bold tracking-tight text-gray-950">
                {stat.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Área operativa */}
      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${
                requierenAtencion > 0
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <ShoppingCart size={21} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Pedidos en operación
              </h2>

              {requierenAtencion > 0 ? (
                <>
                  <p className="mt-1 text-sm text-gray-500">
                    Hay{' '}
                    <strong className="font-semibold text-gray-800">
                      {requierenAtencion}
                    </strong>{' '}
                    {requierenAtencion === 1
                      ? 'pedido que requiere'
                      : 'pedidos que requieren'}{' '}
                    seguimiento.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                      {pendientes} pendientes
                    </span>

                    <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                      {preparando} preparando
                    </span>
                  </div>
                </>
              ) : (
                <p className="mt-1 text-sm text-gray-500">
                  No hay pedidos pendientes ni en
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
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';

interface PedidoUsuario {
  id: number;
  total: number;
  estado: string;
  created_at: string;
}

interface UsuarioDetalle {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  rol: string;
  puntos: number;
  activo: boolean;
  created_at: string;
  pedidos: PedidoUsuario[];
}

export default function AdminUsuarioDetalle() {
  const { id } = useParams();

  const [usuario, setUsuario] =
    useState<UsuarioDetalle | null>(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarUsuario();
  }, [id]);

  const cargarUsuario = async () => {
    if (!id) {
      setError('No se recibió un identificador de usuario válido.');
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError('');

      const { data } = await api.get(
        `/admin/usuarios/${id}`
      );

      setUsuario({
        ...data,
        pedidos: Array.isArray(data?.pedidos)
          ? data.pedidos
          : [],
      });
    } catch (err: any) {
      console.error(
        'Error cargando detalle del usuario:',
        err
      );

      setError(
        err.response?.data?.error ||
          'No fue posible cargar la información del cliente.'
      );
    } finally {
      setCargando(false);
    }
  };

  const resumenPedidos = useMemo(() => {
    const pedidos = usuario?.pedidos || [];

    return {
      total: pedidos.length,

      pendientes: pedidos.filter(
        (pedido) => pedido.estado === 'Pendiente'
      ).length,

      proceso: pedidos.filter(
        (pedido) =>
          pedido.estado === 'En preparación' ||
          pedido.estado === 'En camino'
      ).length,

      entregados: pedidos.filter(
        (pedido) => pedido.estado === 'Entregado'
      ).length,

      gastado: pedidos
        .filter(
          (pedido) => pedido.estado !== 'Cancelado'
        )
        .reduce(
          (total, pedido) =>
            total + Number(pedido.total || 0),
          0
        ),
    };
  }, [usuario]);

  const formatearFecha = (fecha?: string) => {
    if (!fecha) return 'Sin fecha';

    const parsed = new Date(fecha);

    if (Number.isNaN(parsed.getTime())) {
      return 'Sin fecha';
    }

    return parsed.toLocaleDateString('es-GT', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatearFechaCompleta = (fecha?: string) => {
    if (!fecha) return 'Sin fecha';

    const parsed = new Date(fecha);

    if (Number.isNaN(parsed.getTime())) {
      return 'Sin fecha';
    }

    return parsed.toLocaleString('es-GT', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatearMoneda = (
    valor: number | string
  ) => {
    const numero = Number(valor);

    if (Number.isNaN(numero)) {
      return 'Q0.00';
    }

    return `Q${numero.toFixed(2)}`;
  };

  const obtenerIniciales = (nombre?: string) => {
    if (!nombre) return 'U';

    return nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte.charAt(0))
      .join('')
      .toUpperCase();
  };

  const EstadoPedido = ({
    estado,
  }: {
    estado: string;
  }) => {
    switch (estado) {
      case 'Pendiente':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            <Clock3 size={13} />
            Pendiente
          </span>
        );

      case 'En preparación':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            <Package size={13} />
            Preparando
          </span>
        );

      case 'En camino':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
            <Truck size={13} />
            Entregando
          </span>
        );

      case 'Entregado':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={13} />
            Entregado
          </span>
        );

      case 'Cancelado':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
            <XCircle size={13} />
            Cancelado
          </span>
        );

      default:
        return (
          <span className="inline-flex rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-600">
            {estado}
          </span>
        );
    }
  };

  if (cargando) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-44 animate-pulse rounded-xl bg-gray-200" />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="h-80 animate-pulse rounded-2xl border border-gray-200 bg-white" />

          <div className="space-y-4 xl:col-span-2">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-2xl border border-gray-200 bg-white"
                />
              ))}
            </div>

            <div className="h-72 animate-pulse rounded-2xl border border-gray-200 bg-white" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !usuario) {
    return (
      <div className="space-y-6">
        <Link
          to="/admin/usuarios"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition-colors hover:text-coffee-700"
        >
          <ArrowLeft size={16} />
          Volver a usuarios
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertCircle size={21} />
              </div>

              <div>
                <p className="font-semibold text-red-800">
                  No fue posible cargar el cliente
                </p>

                <p className="mt-1 text-sm text-red-600">
                  {error ||
                    'No encontramos la información solicitada.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={cargarUsuario}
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

  return (
    <div className="space-y-6">
      {/* Regresar */}
      <Link
        to="/admin/usuarios"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition-colors hover:text-coffee-700"
      >
        <ArrowLeft size={16} />
        Volver a usuarios
      </Link>

      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Cliente #{usuario.id}
          </p>

          <h1 className="admin-page-title">
            Detalle del Usuario
          </h1>

          <p className="admin-page-description">
            Información general e historial de pedidos del
            cliente.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarUsuario}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <RefreshCw size={16} />
          Actualizar
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Perfil */}
        <aside className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-coffee-100 font-display text-xl font-bold text-coffee-700">
                {obtenerIniciales(usuario.nombre)}
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold text-gray-900">
                  {usuario.nombre}
                </h2>

                <div className="mt-2">
                  {usuario.activo ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Cuenta activa
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                      Cuenta suspendida
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Contacto
              </p>

              <div className="mt-3 space-y-3">
                <div className="flex items-start gap-3">
                  <Mail
                    size={16}
                    className="mt-0.5 flex-shrink-0 text-gray-400"
                  />

                  <span className="break-all text-sm text-gray-600">
                    {usuario.email}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Phone
                    size={16}
                    className="flex-shrink-0 text-gray-400"
                  />

                  <span className="text-sm text-gray-600">
                    {usuario.telefono ||
                      'Sin teléfono registrado'}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Registro
              </p>

              <div className="mt-3 flex items-center gap-3">
                <CalendarDays
                  size={16}
                  className="text-gray-400"
                />

                <span className="text-sm text-gray-600">
                  {formatearFecha(usuario.created_at)}
                </span>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Programa de fidelidad
              </p>

              <div className="mt-3 flex items-center justify-between rounded-xl bg-amber-50 p-4">
                <div className="flex items-center gap-3">
                  <Award
                    size={20}
                    className="text-amber-600"
                  />

                  <span className="text-sm font-medium text-amber-800">
                    Puntos disponibles
                  </span>
                </div>

                <span className="font-display text-xl font-bold text-amber-700">
                  {Number(
                    usuario.puntos || 0
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Pedidos */}
        <div className="space-y-6 xl:col-span-2">
          {/* Métricas */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                <ShoppingBag size={17} />
              </div>

              <p className="mt-4 font-display text-2xl font-bold text-gray-950">
                {resumenPedidos.total}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Pedidos totales
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock3 size={17} />
              </div>

              <p className="mt-4 font-display text-2xl font-bold text-gray-950">
                {resumenPedidos.pendientes}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Pendientes
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Package size={17} />
              </div>

              <p className="mt-4 font-display text-2xl font-bold text-gray-950">
                {resumenPedidos.proceso}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                En proceso
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={17} />
              </div>

              <p className="mt-4 font-display text-2xl font-bold text-gray-950">
                {resumenPedidos.entregados}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Entregados
              </p>
            </div>
          </section>

          {/* Total acumulado */}
          <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Valor acumulado de pedidos
              </p>

              <p className="mt-1 text-xs text-gray-400">
                No incluye pedidos cancelados.
              </p>
            </div>

            <p className="font-display text-2xl font-bold text-coffee-700">
              {formatearMoneda(
                resumenPedidos.gastado
              )}
            </p>
          </section>

          {/* Historial */}
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-lg font-semibold text-gray-900">
                Historial de pedidos
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Órdenes realizadas por este cliente.
              </p>
            </div>

            <div className="admin-scrollbar overflow-x-auto">
              {usuario.pedidos.length > 0 ? (
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-gray-50/80">
                    <tr className="text-xs uppercase tracking-wider text-gray-400">
                      <th className="px-6 py-4 font-semibold">
                        Pedido
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Fecha
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Total
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Estado
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {usuario.pedidos.map(
                      (pedido) => (
                        <tr
                          key={pedido.id}
                          className="transition-colors hover:bg-gray-50/70"
                        >
                          <td className="px-6 py-5">
                            <span className="font-semibold text-gray-900">
                              #{pedido.id}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-sm text-gray-500">
                            {formatearFechaCompleta(
                              pedido.created_at
                            )}
                          </td>

                          <td className="px-6 py-5 font-semibold text-gray-900">
                            {formatearMoneda(
                              pedido.total
                            )}
                          </td>

                          <td className="px-6 py-5">
                            <EstadoPedido
                              estado={
                                pedido.estado
                              }
                            />
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                    <ShoppingBag size={23} />
                  </div>

                  <h3 className="mt-4 font-semibold text-gray-800">
                    Sin pedidos registrados
                  </h3>

                  <p className="mt-1 text-sm text-gray-400">
                    Este cliente todavía no ha
                    realizado pedidos.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
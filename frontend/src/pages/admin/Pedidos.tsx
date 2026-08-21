import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';

interface Pedido {
  id: number;
  subtotal: number;
  descuento: number;
  total: number;
  metodo_pago: string;
  estado: string;
  created_at: string;
  cliente: string;
}

interface DetalleItem {
  cantidad: number;
  precio_unitario: number;
  nombre: string;
}

interface PedidoDetalleCompleto extends Pedido {
  email: string;
  direccion: string;
  detalle: DetalleItem[];
}

type FiltroEstado =
  | 'Todos'
  | 'Pendiente'
  | 'En preparación'
  | 'En camino'
  | 'Entregado'
  | 'Cancelado';

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>('Todos');

  const [modalAbierto, setModalAbierto] =
    useState(false);

  const [pedidoDetalle, setPedidoDetalle] =
    useState<PedidoDetalleCompleto | null>(null);

  const [cargandoDetalle, setCargandoDetalle] =
    useState(false);

  const [pedidoActualizando, setPedidoActualizando] =
    useState<number | null>(null);

  useEffect(() => {
    cargarPedidos();
  }, []);

  const cargarPedidos = async () => {
    try {
      setCargando(true);
      setError('');

      const { data } = await api.get('/admin/pedidos');

      setPedidos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error cargando pedidos:', err);
      setError('Error al cargar la lista de pedidos.');
    } finally {
      setCargando(false);
    }
  };

  const verDetalle = async (id: number) => {
    try {
      setCargandoDetalle(true);
      setPedidoDetalle(null);
      setModalAbierto(true);

      const { data } = await api.get(
        `/admin/pedidos/${id}`
      );

      setPedidoDetalle(data);
    } catch (err) {
      console.error('Error cargando detalle:', err);

      setModalAbierto(false);

      alert(
        'Error al cargar el detalle del pedido.'
      );
    } finally {
      setCargandoDetalle(false);
    }
  };

  const cambiarEstado = async (
    id: number,
    nuevoEstado: string,
    solicitarConfirmacion = false
  ) => {
    if (solicitarConfirmacion) {
      const confirmar = window.confirm(
        `¿Seguro que deseas cambiar el pedido #${id} a "${nuevoEstado}"?`
      );

      if (!confirmar) return;
    }

    try {
      setPedidoActualizando(id);
      setError('');

      const { data } = await api.put(
        `/admin/pedidos/${id}/estado`,
        {
          estado: nuevoEstado,
        }
      );

      setPedidos((actuales) =>
        actuales.map((pedido) =>
          pedido.id === id
            ? {
                ...pedido,
                ...data,
                estado:
                  data?.estado ?? nuevoEstado,
              }
            : pedido
        )
      );

      if (pedidoDetalle?.id === id) {
        setPedidoDetalle((actual) =>
          actual
            ? {
                ...actual,
                ...data,
                estado:
                  data?.estado ?? nuevoEstado,
              }
            : actual
        );
      }
    } catch (err: any) {
      console.error(
        'Error cambiando estado:',
        err
      );

      setError(
        err.response?.data?.error ||
          'No fue posible actualizar el estado del pedido.'
      );
    } finally {
      setPedidoActualizando(null);
    }
  };

  const marcarEntregado = (id: number) => {
    cambiarEstado(id, 'Entregado', true);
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

  const formatearFecha = (fecha: string) => {
    const parsed = new Date(fecha);

    if (Number.isNaN(parsed.getTime())) {
      return 'Fecha no disponible';
    }

    return parsed.toLocaleString('es-GT', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const obtenerConfiguracionEstado = (
    estado: string
  ) => {
    switch (estado) {
      case 'Pendiente':
        return {
          label: 'Pendiente',
          icon: Clock3,
          badge:
            'border-amber-200 bg-amber-50 text-amber-700',
        };

      case 'En preparación':
        return {
          label: 'Preparando',
          icon: Package,
          badge:
            'border-blue-200 bg-blue-50 text-blue-700',
        };

      case 'En camino':
        return {
          label: 'Entregando',
          icon: Truck,
          badge:
            'border-violet-200 bg-violet-50 text-violet-700',
        };

      case 'Entregado':
        return {
          label: 'Entregado',
          icon: CheckCircle2,
          badge:
            'border-emerald-200 bg-emerald-50 text-emerald-700',
        };

      case 'Cancelado':
        return {
          label: 'Cancelado',
          icon: XCircle,
          badge:
            'border-red-200 bg-red-50 text-red-700',
        };

      default:
        return {
          label: estado,
          icon: Clock3,
          badge:
            'border-gray-200 bg-gray-50 text-gray-600',
        };
    }
  };

  const EstadoBadge = ({
    estado,
  }: {
    estado: string;
  }) => {
    const config =
      obtenerConfiguracionEstado(estado);

    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${config.badge}`}
      >
        <Icon size={13} />
        {config.label}
      </span>
    );
  };

  const obtenerSiguienteEstado = (
    estado: string
  ) => {
    switch (estado) {
      case 'Pendiente':
        return {
          estado: 'En preparación',
          texto: 'Preparar',
          icon: Package,
        };

      case 'En preparación':
        return {
          estado: 'En camino',
          texto: 'Despachar',
          icon: Truck,
        };

      case 'En camino':
        return {
          estado: 'Entregado',
          texto: 'Entregar',
          icon: CheckCircle2,
        };

      default:
        return null;
    }
  };

  const pedidosFiltrados = useMemo(() => {
    const texto =
      busqueda.trim().toLowerCase();

    return pedidos.filter((pedido) => {
      const coincideEstado =
        filtroEstado === 'Todos' ||
        pedido.estado === filtroEstado;

      const coincideBusqueda =
        texto.length === 0 ||
        pedido.cliente
          ?.toLowerCase()
          .includes(texto) ||
        String(pedido.id).includes(texto);

      return (
        coincideEstado && coincideBusqueda
      );
    });
  }, [pedidos, busqueda, filtroEstado]);

  const resumen = useMemo(
    () => ({
      todos: pedidos.length,

      pendientes: pedidos.filter(
        (pedido) =>
          pedido.estado === 'Pendiente'
      ).length,

      preparando: pedidos.filter(
        (pedido) =>
          pedido.estado === 'En preparación'
      ).length,

      entregando: pedidos.filter(
        (pedido) =>
          pedido.estado === 'En camino'
      ).length,

      entregados: pedidos.filter(
        (pedido) =>
          pedido.estado === 'Entregado'
      ).length,
    }),
    [pedidos]
  );

  const filtros: Array<{
    label: string;
    value: FiltroEstado;
    cantidad: number;
  }> = [
    {
      label: 'Todos',
      value: 'Todos',
      cantidad: resumen.todos,
    },
    {
      label: 'Pendientes',
      value: 'Pendiente',
      cantidad: resumen.pendientes,
    },
    {
      label: 'Preparando',
      value: 'En preparación',
      cantidad: resumen.preparando,
    },
    {
      label: 'Entregando',
      value: 'En camino',
      cantidad: resumen.entregando,
    },
    {
      label: 'Entregados',
      value: 'Entregado',
      cantidad: resumen.entregados,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Operaciones
          </p>

          <h1 className="admin-page-title">
            Gestión de Pedidos
          </h1>

          <p className="admin-page-description">
            Supervisa las órdenes y actualiza su
            estado durante la preparación y
            entrega.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarPedidos}
          disabled={cargando}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              cargando ? 'animate-spin' : ''
            }
          />

          Actualizar
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle
            size={20}
            className="mt-0.5 flex-shrink-0"
          />

          <div className="flex-1">
            <p className="text-sm font-semibold">
              No fue posible completar la
              operación
            </p>

            <p className="mt-1 text-sm text-red-600">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setError('')}
            className="text-red-400 hover:text-red-700"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Resumen compacto */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() =>
            setFiltroEstado('Pendiente')
          }
          className={`rounded-2xl border p-4 text-left transition-all ${
            filtroEstado === 'Pendiente'
              ? 'border-amber-300 bg-amber-50'
              : 'border-gray-200 bg-white hover:border-amber-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <Clock3
              size={18}
              className="text-amber-600"
            />

            <span className="text-xs text-gray-400">
              Pendientes
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.pendientes}
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setFiltroEstado('En preparación')
          }
          className={`rounded-2xl border p-4 text-left transition-all ${
            filtroEstado === 'En preparación'
              ? 'border-blue-300 bg-blue-50'
              : 'border-gray-200 bg-white hover:border-blue-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <Package
              size={18}
              className="text-blue-600"
            />

            <span className="text-xs text-gray-400">
              Preparando
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.preparando}
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setFiltroEstado('En camino')
          }
          className={`rounded-2xl border p-4 text-left transition-all ${
            filtroEstado === 'En camino'
              ? 'border-violet-300 bg-violet-50'
              : 'border-gray-200 bg-white hover:border-violet-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <Truck
              size={18}
              className="text-violet-600"
            />

            <span className="text-xs text-gray-400">
              Entregando
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.entregando}
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setFiltroEstado('Entregado')
          }
          className={`rounded-2xl border p-4 text-left transition-all ${
            filtroEstado === 'Entregado'
              ? 'border-emerald-300 bg-emerald-50'
              : 'border-gray-200 bg-white hover:border-emerald-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <CheckCircle2
              size={18}
              className="text-emerald-600"
            />

            <span className="text-xs text-gray-400">
              Entregados
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.entregados}
          </p>
        </button>
      </section>

      {/* Pedidos */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Filtros */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(event) =>
                setBusqueda(event.target.value)
              }
              placeholder="Buscar por cliente o ID..."
              className="admin-search pl-10"
            />
          </div>

          <div className="admin-scrollbar flex gap-2 overflow-x-auto pb-1 lg:pb-0">
            {filtros.map((filtro) => (
              <button
                key={filtro.value}
                type="button"
                onClick={() =>
                  setFiltroEstado(filtro.value)
                }
                className={`flex flex-shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  filtroEstado === filtro.value
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {filtro.label}

                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    filtroEstado === filtro.value
                      ? 'bg-white/15 text-white'
                      : 'bg-white text-gray-500'
                  }`}
                >
                  {filtro.cantidad}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="admin-scrollbar overflow-x-auto">
          {cargando ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : pedidosFiltrados.length > 0 ? (
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">
                    Pedido
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Cliente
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

                  <th className="px-6 py-4 text-right font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {pedidosFiltrados.map(
                  (pedido) => {
                    const siguiente =
                      obtenerSiguienteEstado(
                        pedido.estado
                      );

                    const actualizando =
                      pedidoActualizando ===
                      pedido.id;

                    const puedeFinalizar =
                      pedido.estado !==
                        'Entregado' &&
                      pedido.estado !==
                        'Cancelado';

                    return (
                      <tr
                        key={pedido.id}
                        className="transition-colors hover:bg-gray-50/70"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                              <ShoppingBag
                                size={18}
                              />
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                #{pedido.id}
                              </p>

                              <p className="mt-0.5 text-xs capitalize text-gray-400">
                                {pedido.metodo_pago ||
                                  'No especificado'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5 font-medium text-gray-800">
                          {pedido.cliente ||
                            'Cliente no disponible'}
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-500">
                          {formatearFecha(
                            pedido.created_at
                          )}
                        </td>

                        <td className="px-6 py-5 font-semibold text-gray-900">
                          {formatearMoneda(
                            pedido.total
                          )}
                        </td>

                        <td className="px-6 py-5">
                          <EstadoBadge
                            estado={
                              pedido.estado
                            }
                          />
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            {/* Detalle */}
                            <button
                              type="button"
                              onClick={() =>
                                verDetalle(
                                  pedido.id
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
                              title="Ver detalle"
                            >
                              <Eye size={16} />
                            </button>

                            {/* Flujo normal */}
                            {siguiente && (
                              <button
                                type="button"
                                disabled={
                                  actualizando
                                }
                                onClick={() =>
                                  cambiarEstado(
                                    pedido.id,
                                    siguiente.estado
                                  )
                                }
                                className="inline-flex min-w-[108px] items-center justify-center gap-2 rounded-xl bg-gray-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-coffee-700 disabled:opacity-50"
                              >
                                {actualizando ? (
                                  <RefreshCw
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <>
                                    <siguiente.icon
                                      size={14}
                                    />

                                    {
                                      siguiente.texto
                                    }

                                    <ArrowRight
                                      size={13}
                                    />
                                  </>
                                )}
                              </button>
                            )}

                            {/* NUEVO: entregar directamente */}
                            {puedeFinalizar && (
                              <button
                                type="button"
                                disabled={
                                  actualizando
                                }
                                onClick={() =>
                                  marcarEntregado(
                                    pedido.id
                                  )
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                                title="Marcar directamente como entregado"
                              >
                                <CheckCircle2
                                  size={14}
                                />
                                Entregado
                              </button>
                            )}

                            {/* Cancelar */}
                            {puedeFinalizar && (
                              <button
                                type="button"
                                disabled={
                                  actualizando
                                }
                                onClick={() =>
                                  cambiarEstado(
                                    pedido.id,
                                    'Cancelado',
                                    true
                                  )
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-white text-red-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                title="Cancelar pedido"
                              >
                                <X size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <ShoppingBag size={23} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No encontramos pedidos
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-400">
                No existen pedidos que coincidan
                con la búsqueda o el estado
                seleccionado.
              </p>

              {(busqueda ||
                filtroEstado !== 'Todos') && (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('');
                    setFiltroEstado('Todos');
                  }}
                  className="mt-4 text-sm font-semibold text-coffee-700"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Modal detalle */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                  Información del pedido
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  Pedido #
                  {pedidoDetalle?.id ?? ''}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setModalAbierto(false)
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-scrollbar overflow-y-auto p-6">
              {cargandoDetalle ? (
                <div className="space-y-4 py-4">
                  <div className="h-24 animate-pulse rounded-2xl bg-gray-100" />
                  <div className="h-52 animate-pulse rounded-2xl bg-gray-100" />
                </div>
              ) : pedidoDetalle ? (
                <div className="space-y-6">
                  {/* Datos principales */}
                  <div className="grid grid-cols-1 gap-4 rounded-2xl bg-gray-50 p-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Cliente
                      </p>

                      <p className="mt-2 font-semibold text-gray-900">
                        {
                          pedidoDetalle.cliente
                        }
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {pedidoDetalle.email}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Entrega
                      </p>

                      <p className="mt-2 text-sm font-medium text-gray-700">
                        {pedidoDetalle.direccion ||
                          'Recoger en tienda'}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {formatearFecha(
                          pedidoDetalle.created_at
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Método de pago
                      </p>

                      <p className="mt-2 text-sm font-medium capitalize text-gray-700">
                        {pedidoDetalle.metodo_pago ||
                          'No especificado'}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Estado
                      </p>

                      <EstadoBadge
                        estado={
                          pedidoDetalle.estado
                        }
                      />
                    </div>
                  </div>

                  {/* Productos */}
                  <div className="overflow-hidden rounded-2xl border border-gray-200">
                    <div className="border-b border-gray-100 px-5 py-4">
                      <h3 className="font-semibold text-gray-900">
                        Productos del pedido
                      </h3>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="bg-gray-50">
                          <tr className="text-xs uppercase tracking-wider text-gray-400">
                            <th className="px-5 py-3 font-semibold">
                              Producto
                            </th>

                            <th className="px-5 py-3 text-center font-semibold">
                              Cant.
                            </th>

                            <th className="px-5 py-3 text-right font-semibold">
                              Precio
                            </th>

                            <th className="px-5 py-3 text-right font-semibold">
                              Subtotal
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                          {pedidoDetalle.detalle.map(
                            (
                              item,
                              index
                            ) => (
                              <tr
                                key={index}
                              >
                                <td className="px-5 py-4 font-medium text-gray-800">
                                  {
                                    item.nombre
                                  }
                                </td>

                                <td className="px-5 py-4 text-center text-gray-500">
                                  {
                                    item.cantidad
                                  }
                                </td>

                                <td className="px-5 py-4 text-right text-gray-500">
                                  {formatearMoneda(
                                    item.precio_unitario
                                  )}
                                </td>

                                <td className="px-5 py-4 text-right font-semibold text-gray-800">
                                  {formatearMoneda(
                                    Number(
                                      item.precio_unitario
                                    ) *
                                      item.cantidad
                                  )}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="ml-auto w-full max-w-sm space-y-3 rounded-2xl bg-gray-50 p-5">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        Subtotal
                      </span>

                      <span className="font-medium text-gray-800">
                        {formatearMoneda(
                          pedidoDetalle.subtotal
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        Descuento
                      </span>

                      <span className="font-medium text-emerald-600">
                        -
                        {formatearMoneda(
                          pedidoDetalle.descuento
                        )}
                      </span>
                    </div>

                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900">
                          Total
                        </span>

                        <span className="font-display text-xl font-bold text-coffee-700">
                          {formatearMoneda(
                            pedidoDetalle.total
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setModalAbierto(false)
                      }
                      className="btn-outline"
                    >
                      Cerrar
                    </button>

                    <div className="flex flex-wrap justify-end gap-2">
                      {pedidoDetalle.estado !==
                        'Entregado' &&
                        pedidoDetalle.estado !==
                          'Cancelado' && (
                          <>
                            <button
                              type="button"
                              disabled={
                                pedidoActualizando ===
                                pedidoDetalle.id
                              }
                              onClick={() =>
                                cambiarEstado(
                                  pedidoDetalle.id,
                                  'Cancelado',
                                  true
                                )
                              }
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <XCircle
                                size={16}
                              />
                              Cancelar
                            </button>

                            <button
                              type="button"
                              disabled={
                                pedidoActualizando ===
                                pedidoDetalle.id
                              }
                              onClick={() =>
                                marcarEntregado(
                                  pedidoDetalle.id
                                )
                              }
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCircle2
                                size={16}
                              />
                              Marcar entregado
                            </button>
                          </>
                        )}

                      {(() => {
                        const siguiente =
                          obtenerSiguienteEstado(
                            pedidoDetalle.estado
                          );

                        if (!siguiente) {
                          return null;
                        }

                        const Icon =
                          siguiente.icon;

                        return (
                          <button
                            type="button"
                            disabled={
                              pedidoActualizando ===
                              pedidoDetalle.id
                            }
                            onClick={() =>
                              cambiarEstado(
                                pedidoDetalle.id,
                                siguiente.estado
                              )
                            }
                            className="btn-primary"
                          >
                            {pedidoActualizando ===
                            pedidoDetalle.id ? (
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Icon
                                size={16}
                              />
                            )}

                            {
                              siguiente.texto
                            }

                            <ArrowRight
                              size={15}
                            />
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <AlertCircle
                    size={28}
                    className="mx-auto text-red-400"
                  />

                  <p className="mt-3 text-sm text-gray-500">
                    No fue posible cargar la
                    información del pedido.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
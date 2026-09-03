import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  User,
  XCircle,
  type LucideIcon,
} from 'lucide-react';

import { useEffect, useState } from 'react';

import { Link, useParams } from 'react-router-dom';

import api from '../../api/axios';

/* =========================================================
   TIPOS
========================================================= */

interface DetalleProducto {
  nombre: string;
  cantidad: number;
  precio_unitario: number | string;
  es_canje?: boolean;
}

interface Pedido {
  id: number;
  cliente: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  direccion_referencia?: string;
  direccion_lat?: number | string | null;
  direccion_lng?: number | string | null;

  subtotal: number | string;
  descuento: number | string;
  total: number | string;

  metodo_pago: string;
  estado: string;
  created_at: string;

  detalle: DetalleProducto[];
}

/* =========================================================
   UTILIDADES
========================================================= */

function formatoMoneda(
  valor: number | string | undefined
) {
  return `Q${Number(valor || 0).toFixed(2)}`;
}

function formatoFecha(fecha: string) {
  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) {
    return 'Fecha no disponible';
  }

  return new Intl.DateTimeFormat('es-GT', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

function metodoPagoTexto(metodo: string) {
  if (metodo === 'tarjeta') {
    return 'Tarjeta';
  }

  if (metodo === 'efectivo') {
    return 'Efectivo';
  }

  if (metodo === 'canje_recompensa') {
    return 'Canje de recompensa';
  }

  return metodo || 'No especificado';
}

/* =========================================================
   COMPONENTE PRINCIPAL
========================================================= */

export default function AdminPedidoDetalle() {
  const { id } = useParams();

  const [pedido, setPedido] =
    useState<Pedido | null>(null);

  const [cargando, setCargando] =
    useState(true);

  const [error, setError] =
    useState('');

  /* =======================================================
     CARGA DEL PEDIDO
  ======================================================= */

  const cargarPedido = async () => {
    if (!id) {
      setError('No se proporcionó un pedido válido.');
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError('');

      const { data } = await api.get(
        `/admin/pedidos/${id}`
      );

      setPedido(data);
    } catch (err: any) {
      console.error(
        'Error cargando detalle del pedido:',
        err
      );

      setError(
        err.response?.data?.error ||
          'No fue posible cargar el detalle del pedido.'
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargarPedido();
  }, [id]);

  /* =======================================================
     CARGANDO
  ======================================================= */

  if (cargando) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-72 animate-pulse rounded-lg bg-gray-200" />

        <div className="grid gap-5 xl:grid-cols-3">
          <div className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white xl:col-span-2" />

          <div className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-gray-200 bg-white" />
      </div>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (error || !pedido) {
    return (
      <div className="space-y-6">
        <Link
          to="/admin/pedidos"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
        >
          <ArrowLeft size={16} />
          Volver a pedidos
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <XCircle
                size={20}
                className="mt-0.5 flex-shrink-0 text-red-600"
              />

              <div>
                <p className="font-semibold text-red-800">
                  No fue posible cargar el pedido
                </p>

                <p className="mt-1 text-sm text-red-600">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void cargarPedido()}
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

  /* =======================================================
     DATOS CALCULADOS
  ======================================================= */

  const cantidadProductos =
    pedido?.detalle?.reduce(
      (total, item) =>
        total + Number(item.cantidad || 0),
      0
    ) || 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="space-y-6">
      {/* VOLVER */}

      <Link
        to="/admin/pedidos"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
      >
        <ArrowLeft size={16} />
        Volver a pedidos
      </Link>

      {/* ENCABEZADO */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Operaciones
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="admin-page-title">
              Pedido #{pedido.id}
            </h1>

            <EstadoBadge estado={pedido.estado} />
          </div>

          <p className="admin-page-description">
            Información del cliente, dirección de
            entrega y productos incluidos en el pedido.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void cargarPedido()}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900"
        >
          <RefreshCw size={16} />
          Actualizar
        </button>
      </div>

      {/* INFORMACIÓN PRINCIPAL */}

      <div className="grid gap-5 xl:grid-cols-3">
        {/* CLIENTE Y ENTREGA */}

        <section className="rounded-2xl border border-gray-200 bg-white shadow-sm xl:col-span-2">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="font-semibold text-gray-900">
              Cliente y entrega
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Datos necesarios para identificar al
              cliente y realizar la entrega.
            </p>
          </div>

          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* CLIENTE */}

            <div className="space-y-5">
              <InfoItem
                icon={User}
                label="Cliente"
                value={
                  pedido.cliente ||
                  'No disponible'
                }
              />

              <InfoItem
                icon={Mail}
                label="Correo electrónico"
                value={
                  pedido.email ||
                  'No disponible'
                }
              />

              <InfoItem
                icon={Phone}
                label="Teléfono"
                value={
                  pedido.telefono ||
                  'No registrado'
                }
              />
            </div>

            {/* ENTREGA */}

            <div className="space-y-5">
              <InfoItem
                icon={MapPin}
                label="Dirección de entrega"
                value={
                  pedido.direccion || pedido.direccion_referencia ||
                  'UVG Campus Sur'
                }
              />

              {pedido.direccion_referencia && (
                <InfoItem
                  icon={MapPin}
                  label="Referencia de entrega"
                  value={pedido.direccion_referencia}
                />
              )}

              {pedido.direccion_lat != null &&
                pedido.direccion_lng != null && (
                  <InfoItem
                    icon={MapPin}
                    label="Coordenadas GPS"
                    value={`${pedido.direccion_lat}, ${pedido.direccion_lng}`}
                  />
                )}

              <div className="pt-1">
                <a
                  href={
                    pedido.direccion_lat != null && pedido.direccion_lng != null
                      ? `https://www.google.com/maps?q=${pedido.direccion_lat},${pedido.direccion_lng}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pedido.direccion_referencia || pedido.direccion || 'UVG Campus Sur, Santa Lucia Cotzumalguapa, Guatemala')}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-coffee-100/90 hover:bg-coffee-200 px-4 py-2.5 text-xs font-extrabold text-coffee-800 transition-all cursor-pointer border border-coffee-200 shadow-2xs"
                >
                  <MapPin size={16} className="text-coffee-700" />
                  Abrir Ubicación en Google Maps ↗
                </a>
              </div>

              <InfoItem
                icon={CalendarDays}
                label="Fecha del pedido"
                value={formatoFecha(
                  pedido.created_at
                )}
              />
            </div>
          </div>
        </section>

        {/* RESUMEN */}

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900">
            Resumen
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Totales y forma de pago.
          </p>

          <div className="mt-6 space-y-4">
            <ResumenFila
              label="Productos"
              value={`${cantidadProductos} ${
                cantidadProductos === 1
                  ? 'unidad'
                  : 'unidades'
              }`}
            />

            <ResumenFila
              label="Subtotal"
              value={formatoMoneda(
                pedido.subtotal
              )}
            />

            <ResumenFila
              label="Descuento"
              value={`-${formatoMoneda(
                pedido.descuento
              )}`}
            />

            <div className="border-t border-gray-100 pt-4">
              <ResumenFila
                label="Total"
                value={formatoMoneda(
                  pedido.total
                )}
                destacado
              />
            </div>

            <div className="border-t border-gray-100 pt-4">
              <InfoItem
                icon={CreditCard}
                label="Método de pago"
                value={metodoPagoTexto(
                  pedido.metodo_pago
                )}
              />
            </div>
          </div>
        </section>
      </div>

      {/* PRODUCTOS */}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-6 py-5">
          <h2 className="font-semibold text-gray-900">
            Productos del pedido
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Detalle de los artículos solicitados.
          </p>
        </div>

        {!pedido.detalle ||
        pedido.detalle.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Este pedido no contiene productos
            registrados.
          </div>
        ) : (
          <div className="admin-scrollbar overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">
                    Producto
                  </th>

                  <th className="px-6 py-4 text-center font-semibold">
                    Cantidad
                  </th>

                  <th className="px-6 py-4 text-right font-semibold">
                    Precio unitario
                  </th>

                  <th className="px-6 py-4 text-right font-semibold">
                    Subtotal
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {pedido.detalle.map(
                  (item, index) => {
                    const subtotal =
                      Number(
                        item.precio_unitario
                      ) *
                      Number(
                        item.cantidad
                      );

                    return (
                      <tr
                        key={`${item.nombre}-${index}`}
                        className="transition-colors hover:bg-gray-50/70"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                              <Package
                                size={16}
                              />
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                {
                                  item.nombre
                                }
                              </p>

                              {item.es_canje && (
                                <p className="mt-0.5 text-xs font-medium text-coffee-600">
                                  Canje de
                                  recompensa
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5 text-center font-medium text-gray-700">
                          {item.cantidad}
                        </td>

                        <td className="px-6 py-5 text-right text-gray-600">
                          {formatoMoneda(
                            item.precio_unitario
                          )}
                        </td>

                        <td className="px-6 py-5 text-right font-semibold text-gray-900">
                          {formatoMoneda(
                            subtotal
                          )}
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/* =========================================================
   ESTADO
========================================================= */

function EstadoBadge({
  estado,
}: {
  estado: string;
}) {
  const estilos: Record<string, string> = {
    Pendiente:
      'border-amber-200 bg-amber-50 text-amber-700',

    'En preparación':
      'border-blue-200 bg-blue-50 text-blue-700',

    'En camino':
      'border-coffee-200 bg-coffee-50 text-coffee-700',

    Entregado:
      'border-emerald-200 bg-emerald-50 text-emerald-700',

    Cancelado:
      'border-red-200 bg-red-50 text-red-700',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        estilos[estado] ||
        'border-gray-200 bg-gray-50 text-gray-700'
      }`}
    >
      {estado}
    </span>
  );
}

/* =========================================================
   INFORMACIÓN
========================================================= */

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-400">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   RESUMEN
========================================================= */

function ResumenFila({
  label,
  value,
  destacado = false,
}: {
  label: string;
  value: string;
  destacado?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span
        className={
          destacado
            ? 'font-semibold text-gray-900'
            : 'text-sm text-gray-500'
        }
      >
        {label}
      </span>

      <span
        className={
          destacado
            ? 'font-display text-xl font-bold text-gray-950'
            : 'text-sm font-semibold text-gray-800'
        }
      >
        {value}
      </span>
    </div>
  );
}
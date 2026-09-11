import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  MapPin,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

/* =========================================================
   TIPOS
========================================================= */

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
  telefono?: string;
  direccion: string;
  direccion_referencia?: string;
  direccion_lat?: number;
  direccion_lng?: number;
  municipio?: string;
  zona?: string;
  detalle: DetalleItem[];
}

type FiltroEstado =
  | 'Todos'
  | 'Pendiente'
  | 'En preparación'
  | 'En camino'
  | 'Entregado'
  | 'Cancelado';

type TipoMensaje =
  | 'success'
  | 'error';

interface Mensaje {
  tipo: TipoMensaje;
  texto: string;
}

interface ConfirmacionEstado {
  pedidoId: number;
  nuevoEstado: string;
  titulo: string;
  descripcion: string;
  tipo: 'success' | 'danger';
}

/* =========================================================
   COMPONENTE
========================================================= */

export default function Pedidos() {
  const { tienePermiso } = useAuth();

  const puedeCambiarEstado =
    tienePermiso(
      'cambiar_estado_pedido'
    );

  const [pedidos, setPedidos] =
    useState<Pedido[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [mensaje, setMensaje] =
    useState<Mensaje | null>(
      null
    );

  const [busqueda, setBusqueda] =
    useState('');

  const [
    filtroEstado,
    setFiltroEstado,
  ] =
    useState<FiltroEstado>(
      'Todos'
    );

  const [
    modalAbierto,
    setModalAbierto,
  ] = useState(false);

  const [
    pedidoDetalle,
    setPedidoDetalle,
  ] =
    useState<PedidoDetalleCompleto | null>(
      null
    );

  const [
    cargandoDetalle,
    setCargandoDetalle,
  ] = useState(false);

  const [
    pedidoActualizando,
    setPedidoActualizando,
  ] =
    useState<number | null>(
      null
    );

  const [
    confirmacion,
    setConfirmacion,
  ] =
    useState<ConfirmacionEstado | null>(
      null
    );

  /* =======================================================
     CARGA
  ======================================================= */

  const cargarPedidosSilencioso = async () => {
    try {
      const { data } = await api.get('/admin/pedidos');
      if (Array.isArray(data)) {
        setPedidos(data);
      }
    } catch (err) {
      console.error('Error actualizando lista de pedidos:', err);
    }
  };

  useEffect(() => {
    void cargarPedidos();

    // Actualización automática periódica cada 6 segundos para recibir nuevos pedidos
    const interval = setInterval(() => {
      void cargarPedidosSilencioso();
    }, 6000);

    const handleNuevoPedido = () => {
      void cargarPedidosSilencioso();
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'manhattan_nuevo_pedido_ts') {
        void cargarPedidosSilencioso();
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
  }, []);

  const mostrarMensaje = (
    tipo: TipoMensaje,
    texto: string
  ) => {
    setMensaje({
      tipo,
      texto,
    });
  };

  const [recargando, setRecargando] = useState(false);

  const cargarPedidos =
    async () => {
      try {
        if (pedidos.length === 0) {
          setCargando(true);
        }
        setRecargando(true);
        setMensaje(null);

        const { data } =
          await api.get(
            '/admin/pedidos'
          );

        setPedidos(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (err: any) {
        console.error(
          'Error cargando pedidos:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'Error al cargar la lista de pedidos.'
        );
      } finally {
        setCargando(false);
        setRecargando(false);
      }
    };

  /* =======================================================
     DETALLE
  ======================================================= */

  const verDetalle =
    async (id: number) => {
      const pedidoExistente = pedidos.find((p) => p.id === id);

      if (pedidoExistente) {
        setPedidoDetalle({
          ...pedidoExistente,
          email: (pedidoExistente as any).email || '',
          telefono: (pedidoExistente as any).telefono || '',
          direccion: (pedidoExistente as any).direccion || '',
          detalle: [],
        } as any);
      } else {
        setPedidoDetalle(null);
      }

      setCargandoDetalle(true);
      setModalAbierto(true);

      try {
        const { data } =
          await api.get(
            `/admin/pedidos/${id}`
          );

        setPedidoDetalle(data);
      } catch (err: any) {
        console.error(
          'Error cargando detalle:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible cargar el detalle del pedido.'
        );
      } finally {
        setCargandoDetalle(false);
      }
    };

  /* =======================================================
     CAMBIAR ESTADO
  ======================================================= */

  const ejecutarCambioEstado =
    async (
      id: number,
      nuevoEstado: string
    ) => {
      if (
        !puedeCambiarEstado
      ) {
        mostrarMensaje(
          'error',
          'Tu rol no tiene permiso para cambiar el estado de los pedidos.'
        );

        return;
      }

      try {
        setPedidoActualizando(
          id
        );

        setMensaje(null);

        const { data } =
          await api.put(
            `/admin/pedidos/${id}/estado`,
            {
              estado:
                nuevoEstado,
            }
          );

        setPedidos(
          (actuales) =>
            actuales.map(
              (pedido) =>
                pedido.id === id
                  ? {
                      ...pedido,
                      ...data,

                      estado:
                        data?.estado ??
                        nuevoEstado,
                    }
                  : pedido
            )
        );

        if (
          pedidoDetalle?.id ===
          id
        ) {
          setPedidoDetalle(
            (actual) =>
              actual
                ? {
                    ...actual,
                    ...data,

                    estado:
                      data?.estado ??
                      nuevoEstado,
                  }
                : actual
          );
        }

        mostrarMensaje(
          'success',
          `Pedido #${id} actualizado a "${nuevoEstado}".`
        );
      } catch (err: any) {
        console.error(
          'Error cambiando estado:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible actualizar el estado del pedido.'
        );
      } finally {
        setPedidoActualizando(
          null
        );
      }
    };

  const cambiarEstado = (
    id: number,
    nuevoEstado: string
  ) => {
    void ejecutarCambioEstado(
      id,
      nuevoEstado
    );
  };

  /* =======================================================
     CONFIRMACIONES PROPIAS
  ======================================================= */

  const solicitarEntregado = (
    id: number
  ) => {
    if (
      !puedeCambiarEstado
    ) {
      return;
    }

    setConfirmacion({
      pedidoId: id,

      nuevoEstado:
        'Entregado',

      titulo:
        'Marcar pedido como entregado',

      descripcion:
        `El pedido #${id} cambiará directamente al estado "Entregado".`,

      tipo: 'success',
    });
  };

  const solicitarCancelacion = (
    id: number
  ) => {
    if (
      !puedeCambiarEstado
    ) {
      return;
    }

    setConfirmacion({
      pedidoId: id,

      nuevoEstado:
        'Cancelado',

      titulo:
        'Cancelar pedido',

      descripcion:
        `El pedido #${id} será marcado como cancelado.`,

      tipo: 'danger',
    });
  };

  const confirmarCambioEstado =
    async () => {
      if (!confirmacion) {
        return;
      }

      const {
        pedidoId,
        nuevoEstado,
      } = confirmacion;

      setConfirmacion(null);

      await ejecutarCambioEstado(
        pedidoId,
        nuevoEstado
      );
    };

  /* =======================================================
     FORMATOS
  ======================================================= */

  const formatearMoneda = (
    valor: number | string
  ) => {
    const numero =
      Number(valor);

    if (
      Number.isNaN(numero)
    ) {
      return 'Q0.00';
    }

    return `Q${numero.toFixed(
      2
    )}`;
  };

  const formatearFecha = (
    fecha: string
  ) => {
    const parsed =
      new Date(fecha);

    if (
      Number.isNaN(
        parsed.getTime()
      )
    ) {
      return 'Fecha no disponible';
    }

    return parsed.toLocaleString(
      'es-GT',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    );
  };

  /* =======================================================
     ESTADOS
  ======================================================= */

  const obtenerConfiguracionEstado =
    (estado: string) => {
      switch (estado) {
        case 'Pendiente':
          return {
            label:
              'Pendiente',

            icon: Clock3,

            badge:
              'border-amber-200/80 bg-amber-50/80 text-amber-800',
          };

        case 'En preparación':
          return {
            label:
              'Preparando',

            icon: Package,

            badge:
              'border-coffee-200 bg-coffee-50 text-coffee-800',
          };

        case 'En camino':
          return {
            label:
              'Entregando',

            icon: Truck,

            badge:
              'border-coffee-300 bg-coffee-100/80 text-coffee-900',
          };

        case 'Entregado':
          return {
            label:
              'Entregado',

            icon:
              CheckCircle2,

            badge:
              'border-emerald-200/80 bg-emerald-50/80 text-emerald-800',
          };

        case 'Cancelado':
          return {
            label:
              'Cancelado',

            icon:
              XCircle,

            badge:
              'border-stone-300 bg-stone-100 text-stone-700',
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
      obtenerConfiguracionEstado(
        estado
      );

    const Icon =
      config.icon;

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${config.badge}`}
      >
        <Icon size={13} />

        {config.label}
      </span>
    );
  };

  const obtenerSiguienteEstado =
    (estado: string) => {
      switch (estado) {
        case 'Pendiente':
          return {
            estado:
              'En preparación',

            texto:
              'Preparar',

            icon: Package,
          };

        case 'En preparación':
          return {
            estado:
              'En camino',

            texto:
              'Despachar',

            icon: Truck,
          };

        case 'En camino':
          return {
            estado:
              'Entregado',

            texto:
              'Entregar',

            icon:
              CheckCircle2,
          };

        default:
          return null;
      }
    };

  /* =======================================================
     FILTROS Y ORDENAMIENTO
  ======================================================= */

  const obtenerPrioridadEstado = (estado: string) => {
    switch (estado) {
      case 'Pendiente':
        return 1;
      case 'En preparación':
        return 2;
      case 'En camino':
      case 'Listo':
        return 3;
      case 'Entregado':
        return 4;
      case 'Cancelado':
        return 5;
      default:
        return 6;
    }
  };

  const pedidosFiltrados =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      const filtrados = pedidos.filter(
        (pedido) => {
          const coincideEstado =
            filtroEstado ===
              'Todos' ||
            pedido.estado ===
              filtroEstado;

          const coincideBusqueda =
            texto.length === 0 ||
            pedido.cliente
              ?.toLowerCase()
              .includes(texto) ||
            String(
              pedido.id
            ).includes(texto);

          return (
            coincideEstado &&
            coincideBusqueda
          );
        }
      );

      // Priorizar primero los pedidos NO terminados (Pendiente, En preparación, En camino)
      return filtrados.sort((a, b) => {
        const prioA = obtenerPrioridadEstado(a.estado);
        const prioB = obtenerPrioridadEstado(b.estado);

        if (prioA !== prioB) {
          return prioA - prioB;
        }

        return b.id - a.id;
      });
    }, [
      pedidos,
      busqueda,
      filtroEstado,
    ]);

  const resumen = useMemo(
    () => ({
      todos:
        pedidos.length,

      pendientes:
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
            'Pendiente'
        ).length,

      preparando:
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
            'En preparación'
        ).length,

      entregando:
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
            'En camino'
        ).length,

      entregados:
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
            'Entregado'
        ).length,

      cancelados:
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
            'Cancelado'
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
      cantidad:
        resumen.todos,
    },
    {
      label: 'Pendientes',
      value: 'Pendiente',
      cantidad:
        resumen.pendientes,
    },
    {
      label: 'Preparando',
      value:
        'En preparación',
      cantidad:
        resumen.preparando,
    },
    {
      label: 'Entregando',
      value: 'En camino',
      cantidad:
        resumen.entregando,
    },
    {
      label: 'Entregados',
      value: 'Entregado',
      cantidad:
        resumen.entregados,
    },
    {
      label: 'Cancelados',
      value: 'Cancelado',
      cantidad:
        resumen.cancelados,
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="space-y-6">
      {/* BARRA DE ACCIONES / ACTUALIZAR */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 sm:px-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <p className="text-xs sm:text-sm text-stone-500 font-medium">Administración y monitoreo de pedidos en tiempo real</p>
        </div>
        <button
          type="button"
          onClick={() => void cargarPedidos()}
          disabled={recargando}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#382320] hover:bg-[#4e362e] active:scale-95 text-white px-5 py-2.5 text-xs font-extrabold transition-all shadow-sm flex-shrink-0 cursor-pointer border border-[#4e362e] disabled:opacity-50"
        >
          <RefreshCw size={15} className={recargando ? 'animate-spin' : ''} />
          <span>{recargando ? 'Actualizando...' : 'Actualizar Pedidos'}</span>
        </button>
      </div>

      {/* MODO CONSULTA */}

      {!puedeCambiarEstado && (
        <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-700">
          <Eye
            size={20}
            className="mt-0.5 flex-shrink-0"
          />

          <div>
            <p className="text-sm font-semibold">
              Modo consulta
            </p>

            <p className="mt-1 text-sm text-blue-600">
              Puedes consultar los
              pedidos y sus detalles,
              pero tu rol no tiene
              permiso para modificar
              su estado.
            </p>
          </div>
        </div>
      )}

      {/* MENSAJES */}

      {mensaje && (
        <MensajeAdmin
          mensaje={mensaje}
          cerrar={() =>
            setMensaje(null)
          }
        />
      )}

      {/* RESUMEN */}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ResumenPedido
          label="Pendientes"
          value={
            resumen.pendientes
          }
          icon={
            <Clock3
              size={18}
            />
          }
          active={
            filtroEstado ===
            'Pendiente'
          }
          onClick={() =>
            setFiltroEstado(
              'Pendiente'
            )
          }
        />

        <ResumenPedido
          label="Preparando"
          value={
            resumen.preparando
          }
          icon={
            <Package
              size={18}
            />
          }
          active={
            filtroEstado ===
            'En preparación'
          }
          onClick={() =>
            setFiltroEstado(
              'En preparación'
            )
          }
        />

        <ResumenPedido
          label="Entregando"
          value={
            resumen.entregando
          }
          icon={
            <Truck
              size={18}
            />
          }
          active={
            filtroEstado ===
            'En camino'
          }
          onClick={() =>
            setFiltroEstado(
              'En camino'
            )
          }
        />

        <ResumenPedido
          label="Entregados"
          value={
            resumen.entregados
          }
          icon={
            <CheckCircle2
              size={18}
            />
          }
          active={
            filtroEstado ===
            'Entregado'
          }
          onClick={() =>
            setFiltroEstado(
              'Entregado'
            )
          }
        />
      </section>

      {/* PEDIDOS */}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* FILTROS */}

        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5 w-full max-w-lg">
            <div className="relative flex-grow">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={busqueda}
                onChange={(event) =>
                  setBusqueda(
                    event.target.value
                  )
                }
                placeholder="Buscar por cliente o ID..."
                className="admin-search pl-10 w-full"
              />
            </div>
            <button
              type="button"
              onClick={() => void cargarPedidos()}
              disabled={recargando}
              title="Actualizar lista de pedidos"
              className="flex items-center gap-1.5 rounded-xl bg-[#382320] hover:bg-[#4e362e] active:scale-95 text-white px-3.5 py-2 text-xs font-extrabold transition-all shadow-xs flex-shrink-0 cursor-pointer border border-[#4e362e] disabled:opacity-50"
            >
              <RefreshCw size={14} className={recargando ? 'animate-spin' : ''} />
              <span>{recargando ? 'Cargando...' : 'Actualizar'}</span>
            </button>
          </div>

          <div className="admin-scrollbar flex gap-2 overflow-x-auto pb-1 lg:pb-0">
            {filtros.map(
              (filtro) => (
                <button
                  key={
                    filtro.value
                  }
                  type="button"
                  onClick={() =>
                    setFiltroEstado(
                      filtro.value
                    )
                  }
                  className={`flex flex-shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    filtroEstado ===
                    filtro.value
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {
                    filtro.label
                  }

                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      filtroEstado ===
                      filtro.value
                        ? 'bg-white/15 text-white'
                        : 'bg-white text-gray-500'
                    }`}
                  >
                    {
                      filtro.cantidad
                    }
                  </span>
                </button>
              )
            )}
          </div>
        </div>

        {/* CONTENIDO */}

        <div className="admin-scrollbar overflow-x-auto">
          {cargando ? (
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">Pedido</th>
                  <th className="px-6 py-4 font-semibold">Cliente</th>
                  <th className="px-6 py-4 font-semibold">Fecha</th>
                  <th className="px-6 py-4 font-semibold">Total</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gray-200/70" />
                        <div className="h-4 w-20 rounded bg-gray-200/70" />
                      </div>
                    </td>
                    <td className="px-6 py-5"><div className="h-4 w-32 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-5"><div className="h-4 w-36 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-5"><div className="h-4 w-16 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-5"><div className="h-6 w-24 rounded-full bg-gray-200/70" /></td>
                    <td className="px-6 py-5 text-right"><div className="ml-auto h-8 w-24 rounded-xl bg-gray-200/70" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : pedidosFiltrados.length >
            0 ? (
            <table className="w-full min-w-[1050px] text-left animate-fade-in">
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
                        key={
                          pedido.id
                        }
                        className="transition-colors hover:bg-gray-50/70"
                      >
                        {/* PEDIDO */}

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                              <ShoppingBag
                                size={
                                  18
                                }
                              />
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                #
                                {
                                  pedido.id
                                }
                              </p>

                              <p className="mt-0.5 text-xs capitalize text-gray-400">
                                {pedido.metodo_pago ||
                                  'No especificado'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* CLIENTE */}

                        <td className="px-6 py-5 font-medium text-gray-800">
                          {pedido.cliente ||
                            'Cliente no disponible'}
                        </td>

                        {/* FECHA */}

                        <td className="px-6 py-5 text-sm text-gray-500">
                          {formatearFecha(
                            pedido.created_at
                          )}
                        </td>

                        {/* TOTAL */}

                        <td className="px-6 py-5 font-semibold text-gray-900">
                          {formatearMoneda(
                            pedido.total
                          )}
                        </td>

                        {/* ESTADO */}

                        <td className="px-6 py-5">
                          <EstadoBadge
                            estado={
                              pedido.estado
                            }
                          />
                        </td>

                        {/* ACCIONES */}

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            {/* DETALLE */}

                            <button
                              type="button"
                              onClick={() =>
                                void verDetalle(
                                  pedido.id
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
                              title="Ver detalle"
                            >
                              <Eye
                                size={
                                  16
                                }
                              />
                            </button>

                            {/* ACCIONES DE ESTADO */}

                            {puedeCambiarEstado && (
                              <>
                                {/* FLUJO NORMAL */}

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
                                        size={
                                          14
                                        }
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <>
                                        <siguiente.icon
                                          size={
                                            14
                                          }
                                        />

                                        {
                                          siguiente.texto
                                        }

                                        <ArrowRight
                                          size={
                                            13
                                          }
                                        />
                                      </>
                                    )}
                                  </button>
                                )}

                                {/* ENTREGA DIRECTA */}

                                {puedeFinalizar && (
                                  <button
                                    type="button"
                                    disabled={
                                      actualizando
                                    }
                                    onClick={() =>
                                      solicitarEntregado(
                                        pedido.id
                                      )
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                                    title="Marcar directamente como entregado"
                                  >
                                    <CheckCircle2
                                      size={
                                        14
                                      }
                                    />

                                    Entregado
                                  </button>
                                )}

                                {/* CANCELAR */}

                                {puedeFinalizar && (
                                  <button
                                    type="button"
                                    disabled={
                                      actualizando
                                    }
                                    onClick={() =>
                                      solicitarCancelacion(
                                        pedido.id
                                      )
                                    }
                                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-white text-red-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                    title="Cancelar pedido"
                                  >
                                    <X
                                      size={
                                        16
                                      }
                                    />
                                  </button>
                                )}
                              </>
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
            <EmptyPedidos
              tieneFiltros={
                Boolean(
                  busqueda
                ) ||
                filtroEstado !==
                  'Todos'
              }
              limpiar={() => {
                setBusqueda('');

                setFiltroEstado(
                  'Todos'
                );
              }}
            />
          )}
        </div>
      </section>

      {/* =================================================
          MODAL DETALLE
      ================================================= */}

      {modalAbierto && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => setModalAbierto(false)}
        >
          <div 
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                  Información del
                  pedido
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  Pedido #
                  {pedidoDetalle?.id ??
                    ''}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setModalAbierto(
                    false
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            {/* CONTENIDO */}

            <div className="admin-scrollbar overflow-y-auto p-6">
              {pedidoDetalle ? (
                <div className="space-y-6">
                  {/* DATOS PRINCIPALES */}

                  <div className="grid grid-cols-1 gap-4 rounded-2xl bg-gray-50 p-5 sm:grid-cols-2">
                    <DetalleDato
                      label="Cliente"
                    >
                      <p className="font-semibold text-gray-900">
                        {
                          pedidoDetalle.cliente
                        }
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {
                          pedidoDetalle.email
                        }
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Teléfono: {pedidoDetalle.telefono || 'No registrado'}
                      </p>
                    </DetalleDato>

                    <DetalleDato
                      label="Entrega"
                    >
                      <p className="text-sm font-semibold text-gray-900">
                        {pedidoDetalle.direccion || pedidoDetalle.direccion_referencia || 'UVG Campus Sur'}
                      </p>

                      {pedidoDetalle.direccion_referencia && (
                        <p className="mt-1.5 text-xs font-bold text-coffee-700 bg-coffee-50 border border-coffee-200/60 rounded-lg p-2">
                          Referencia: {pedidoDetalle.direccion_referencia}
                        </p>
                      )}

                      {/* Botón Abrir Ubicación en Google Maps */}
                      <a
                        href={
                          pedidoDetalle.direccion_lat != null && pedidoDetalle.direccion_lng != null
                            ? `https://www.google.com/maps?q=${pedidoDetalle.direccion_lat},${pedidoDetalle.direccion_lng}`
                            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pedidoDetalle.direccion_referencia || pedidoDetalle.direccion || 'UVG Campus Sur, Santa Lucia Cotzumalguapa, Guatemala')}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-coffee-100/80 hover:bg-coffee-200 px-3 py-1.5 text-xs font-bold text-coffee-800 transition-all cursor-pointer border border-coffee-200 shadow-2xs"
                      >
                        <MapPin size={14} className="text-coffee-700" />
                        Ver en Google Maps ↗
                      </a>

                      {(pedidoDetalle.municipio || pedidoDetalle.zona) && (
                        <p className="mt-1 text-xs text-gray-500">
                          {[pedidoDetalle.municipio, pedidoDetalle.zona]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-400">
                        {formatearFecha(
                          pedidoDetalle.created_at
                        )}
                      </p>
                    </DetalleDato>

                    <DetalleDato
                      label="Método de pago"
                    >
                      <p className="text-sm font-medium capitalize text-gray-700">
                        {pedidoDetalle.metodo_pago ||
                          'No especificado'}
                      </p>
                    </DetalleDato>

                    <DetalleDato
                      label="Estado"
                    >
                      <EstadoBadge
                        estado={
                          pedidoDetalle.estado
                        }
                      />
                    </DetalleDato>
                  </div>

                  {/* PRODUCTOS */}

                  <div className="overflow-hidden rounded-2xl border border-gray-200">
                    <div className="border-b border-gray-100 px-5 py-4">
                      <h3 className="font-semibold text-gray-900">
                        Productos del
                        pedido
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
                          {cargandoDetalle && (!pedidoDetalle.detalle || pedidoDetalle.detalle.length === 0) ? (
                            Array.from({ length: 2 }).map((_, i) => (
                              <tr key={`sk-${i}`} className="animate-pulse">
                                <td className="px-5 py-4"><div className="h-4 w-36 rounded-md bg-gray-100" /></td>
                                <td className="px-5 py-4 text-center"><div className="mx-auto h-4 w-8 rounded-md bg-gray-100" /></td>
                                <td className="px-5 py-4 text-right"><div className="ml-auto h-4 w-16 rounded-md bg-gray-100" /></td>
                                <td className="px-5 py-4 text-right"><div className="ml-auto h-4 w-16 rounded-md bg-gray-100" /></td>
                              </tr>
                            ))
                          ) : (
                            (pedidoDetalle.detalle || []).map(
                              (
                                item,
                                index
                              ) => (
                                <tr
                                  key={
                                    index
                                  }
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
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* TOTALES */}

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

                  {/* ACCIONES */}

                  <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setModalAbierto(
                          false
                        )
                      }
                      className="btn-outline"
                    >
                      Cerrar
                    </button>

                    {puedeCambiarEstado && (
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
                                  solicitarCancelacion(
                                    pedidoDetalle.id
                                  )
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                <XCircle
                                  size={
                                    16
                                  }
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
                                  solicitarEntregado(
                                    pedidoDetalle.id
                                  )
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                              >
                                <CheckCircle2
                                  size={
                                    16
                                  }
                                />

                                Marcar
                                entregado
                              </button>
                            </>
                          )}

                        {(() => {
                          const siguiente =
                            obtenerSiguienteEstado(
                              pedidoDetalle.estado
                            );

                          if (
                            !siguiente
                          ) {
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
                                  size={
                                    16
                                  }
                                  className="animate-spin"
                                />
                              ) : (
                                <Icon
                                  size={
                                    16
                                  }
                                />
                              )}

                              {
                                siguiente.texto
                              }

                              <ArrowRight
                                size={
                                  15
                                }
                              />
                            </button>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <AlertCircle
                    size={28}
                    className="mx-auto text-red-400"
                  />

                  <p className="mt-3 text-sm text-gray-500">
                    No fue posible
                    cargar la
                    información del
                    pedido.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================
          CONFIRMACIÓN
      ================================================= */}

      {confirmacion && (
        <ConfirmacionModal
          confirmacion={
            confirmacion
          }
          procesando={
            pedidoActualizando ===
            confirmacion.pedidoId
          }
          cancelar={() =>
            setConfirmacion(null)
          }
          confirmar={() =>
            void confirmarCambioEstado()
          }
        />
      )}
    </div>
  );
}

/* =========================================================
   COMPONENTES AUXILIARES
========================================================= */

function MensajeAdmin({
  mensaje,
  cerrar,
}: {
  mensaje: Mensaje;
  cerrar: () => void;
}) {
  const success =
    mensaje.tipo ===
    'success';

  useEffect(() => {
    const timer = setTimeout(() => {
      cerrar();
    }, 4500);
    return () => clearTimeout(timer);
  }, [mensaje, cerrar]);

  return (
    <div
      className={`fixed top-6 right-6 z-[100] flex max-w-md items-start gap-3.5 rounded-2xl p-4 shadow-2xl backdrop-blur-md transition-all animate-in fade-in slide-in-from-top-4 duration-300 border ${
        success
          ? 'border-emerald-200/80 bg-emerald-950/95 text-emerald-100 shadow-emerald-950/20'
          : 'border-red-200/80 bg-red-950/95 text-red-100 shadow-red-950/20'
      }`}
    >
      {success ? (
        <CheckCircle2
          size={20}
          className="mt-0.5 flex-shrink-0 text-emerald-400"
        />
      ) : (
        <AlertCircle
          size={20}
          className="mt-0.5 flex-shrink-0 text-red-400"
        />
      )}

      <div className="flex-1 pr-2">
        <p className="text-sm font-bold tracking-tight">
          {success
            ? 'Operación completada'
            : 'No fue posible completar la operación'}
        </p>

        <p className="mt-0.5 text-xs text-stone-300">
          {mensaje.texto}
        </p>
      </div>

      <button
        type="button"
        onClick={cerrar}
        className="opacity-60 transition-opacity hover:opacity-100 text-stone-300 cursor-pointer"
        aria-label="Cerrar mensaje"
      >
        <X size={16} />
      </button>
    </div>
  );
}

function ResumenPedido({
  label,
  value,
  icon,
  active,
  onClick,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-3xl p-5 text-left transition-all cursor-pointer shadow-sm ${
        active
          ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
          : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
      }`}
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
            active
              ? 'bg-white/10 text-white'
              : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
          }`}
        >
          {icon}
        </div>
        <span
          className={`text-xs font-semibold uppercase tracking-wider ${
            active ? 'text-coffee-300' : 'text-gray-400'
          }`}
        >
          {label}
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <p
          className={`font-display text-3xl font-bold tracking-tight ${
            active ? 'text-white' : 'text-gray-900'
          }`}
        >
          {value}
        </p>
      </div>
    </button>
  );
}

function DetalleDato({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      {children}
    </div>
  );
}

function EmptyPedidos({
  tieneFiltros,
  limpiar,
}: {
  tieneFiltros: boolean;
  limpiar: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        <ShoppingBag
          size={23}
        />
      </div>

      <h3 className="mt-4 font-semibold text-gray-800">
        No encontramos pedidos
      </h3>

      <p className="mt-1 max-w-sm text-sm text-gray-400">
        No existen pedidos que
        coincidan con la búsqueda
        o el estado seleccionado.
      </p>

      {tieneFiltros && (
        <button
          type="button"
          onClick={limpiar}
          className="mt-4 text-sm font-semibold text-coffee-700"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}

function ConfirmacionModal({
  confirmacion,
  procesando,
  cancelar,
  confirmar,
}: {
  confirmacion: ConfirmacionEstado;
  procesando: boolean;
  cancelar: () => void;
  confirmar: () => void;
}) {
  const danger =
    confirmacion.tipo ===
    'danger';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
        <div
          className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
            danger
              ? 'bg-red-50 text-red-500'
              : 'bg-emerald-50 text-emerald-600'
          }`}
        >
          {danger ? (
            <XCircle
              size={23}
            />
          ) : (
            <CheckCircle2
              size={23}
            />
          )}
        </div>

        <h3 className="text-xl font-bold text-gray-950">
          {
            confirmacion.titulo
          }
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-gray-500">
          {
            confirmacion.descripcion
          }
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={cancelar}
            disabled={
              procesando
            }
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Volver
          </button>

          <button
            type="button"
            onClick={confirmar}
            disabled={
              procesando
            }
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
              danger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {procesando ? (
              <RefreshCw
                size={16}
                className="animate-spin"
              />
            ) : danger ? (
              <XCircle
                size={16}
              />
            ) : (
              <CheckCircle2
                size={16}
              />
            )}

            {procesando
              ? 'Procesando...'
              : danger
                ? 'Cancelar pedido'
                : 'Marcar entregado'}
          </button>
        </div>
      </div>
    </div>
  );
}
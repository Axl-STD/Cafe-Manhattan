import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';

import {
  AlertCircle,
  Award,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Eye,
  Gift,
  Image as ImageIcon,
  Package,
  Plus,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

/* =========================================================
   TIPOS
========================================================= */

interface Promocion {
  id: number;
  nombre: string;
  descripcion: string;
  descuento_porcentaje: number;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
}

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  stock: number;
  disponible: boolean;
}

interface Recompensa {
  id: number;
  producto_id: number;
  puntos_requeridos: number;
  es_activo: boolean;

  limite_diario: number | null;
  limite_diario_cliente: number | null;
  limite_mensual_cliente: number | null;

  nombre_producto: string;
  precio_producto: number;
  stock_producto: number;
  imagen_url: string;

  created_at?: string;
  updated_at?: string;
}

interface FormRecompensa {
  id?: number;
  producto_id?: number;
  puntos_requeridos: number;
  es_activo: boolean;
  limite_diario: number | null;
  limite_diario_cliente: number | null;
  limite_mensual_cliente: number | null;
}

type TabActual =
  | 'promociones'
  | 'recompensas';

type FiltroEstado =
  | 'Todos'
  | 'Activos'
  | 'Inactivos';

type TipoMensaje =
  | 'success'
  | 'error';

interface Mensaje {
  tipo: TipoMensaje;
  texto: string;
}

/* =========================================================
   COMPONENTE PRINCIPAL
========================================================= */

export default function PromocionesRecompensas() {
  const { tienePermiso } = useAuth();

  const puedeVerPromociones =
    tienePermiso(
      'ver_promociones'
    );

  const puedeGestionarPromociones =
    tienePermiso(
      'gestionar_promociones'
    );

  const puedeVerRecompensas =
    tienePermiso(
      'ver_recompensas'
    );

  const puedeGestionarRecompensas =
    tienePermiso(
      'gestionar_recompensas'
    );

  const tabsDisponibles =
    useMemo<TabActual[]>(() => {
      const tabs: TabActual[] =
        [];

      if (
        puedeVerPromociones
      ) {
        tabs.push(
          'promociones'
        );
      }

      if (
        puedeVerRecompensas
      ) {
        tabs.push(
          'recompensas'
        );
      }

      return tabs;
    }, [
      puedeVerPromociones,
      puedeVerRecompensas,
    ]);

  const [promociones, setPromociones] =
    useState<Promocion[]>([]);

  const [recompensas, setRecompensas] =
    useState<Recompensa[]>([]);

  const [productos, setProductos] =
    useState<Producto[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [mensaje, setMensaje] =
    useState<Mensaje | null>(
      null
    );

  const [tabActual, setTabActual] =
    useState<TabActual>(
      puedeVerPromociones
        ? 'promociones'
        : 'recompensas'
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
    modalPromocion,
    setModalPromocion,
  ] = useState(false);

  const [
    promoActual,
    setPromoActual,
  ] =
    useState<
      Partial<Promocion> | null
    >(null);

  const [
    modalRecompensa,
    setModalRecompensa,
  ] = useState(false);

  const [
    recompensaActual,
    setRecompensaActual,
  ] =
    useState<FormRecompensa | null>(
      null
    );

  const [guardando, setGuardando] =
    useState(false);

  const [
    recompensaConfirmando,
    setRecompensaConfirmando,
  ] =
    useState<Recompensa | null>(
      null
    );

  const [
    desactivando,
    setDesactivando,
  ] =
    useState<number | null>(
      null
    );

  const puedeGestionarActual =
    tabActual ===
    'promociones'
      ? puedeGestionarPromociones
      : puedeGestionarRecompensas;

  /* =======================================================
     PERMISOS / TAB INICIAL
  ======================================================= */

  useEffect(() => {
    if (
      tabsDisponibles.length ===
      0
    ) {
      return;
    }

    if (
      !tabsDisponibles.includes(
        tabActual
      )
    ) {
      setTabActual(
        tabsDisponibles[0]
      );
    }
  }, [
    tabsDisponibles,
    tabActual,
  ]);

  /* =======================================================
     CARGA
  ======================================================= */

  useEffect(() => {
    if (
      tabsDisponibles.length ===
      0
    ) {
      setCargando(false);
      return;
    }

    void cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    tabActual,
    puedeVerPromociones,
    puedeVerRecompensas,
  ]);

  useEffect(() => {
    setBusqueda('');
    setFiltroEstado(
      'Todos'
    );

    setMensaje(null);
  }, [tabActual]);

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

  const cargarDatos =
    async () => {
      try {
        if (promociones.length === 0 && recompensas.length === 0) {
          setCargando(true);
        }
        setRecargando(true);
        setMensaje(null);

        if (
          tabActual ===
          'promociones'
        ) {
          if (
            !puedeVerPromociones
          ) {
            return;
          }

          const { data } =
            await api.get(
              '/admin/promociones'
            );

          setPromociones(
            Array.isArray(data)
              ? data
              : []
          );

          return;
        }

        if (
          !puedeVerRecompensas
        ) {
          return;
        }

        /*
         * Recompensas necesita
         * productos para el formulario.
         *
         * Si el usuario puede ver
         * productos, cargamos ambos.
         * Con el esquema actual,
         * Supervisor y Administrador
         * tienen ver_productos.
         */
        if (
          tienePermiso(
            'ver_productos'
          )
        ) {
          const [
            resRecompensas,
            resProductos,
          ] =
            await Promise.all([
              api.get(
                '/admin/recompensas'
              ),

              api.get(
                '/admin/productos'
              ),
            ]);

          setRecompensas(
            Array.isArray(
              resRecompensas.data
            )
              ? resRecompensas.data
              : []
          );

          setProductos(
            Array.isArray(
              resProductos.data
            )
              ? resProductos.data
              : []
          );

          return;
        }

        const {
          data:
            dataRecompensas,
        } =
          await api.get(
            '/admin/recompensas'
          );

        setRecompensas(
          Array.isArray(
            dataRecompensas
          )
            ? dataRecompensas
            : []
        );

        setProductos([]);
      } catch (err: any) {
        console.error(
          'Error cargando promociones/recompensas:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible cargar la información.'
        );
      } finally {
        setCargando(false);
        setRecargando(false);
      }
    };

  /* =======================================================
     PROMOCIONES
  ======================================================= */

  const abrirNuevaPromocion =
    () => {
      if (
        !puedeGestionarPromociones
      ) {
        return;
      }

      setMensaje(null);

      setPromoActual({
        nombre: '',
        descripcion: '',
        descuento_porcentaje:
          1,
        fecha_inicio: '',
        fecha_fin: '',
        activo: true,
      });

      setModalPromocion(true);
    };

  const abrirEditarPromocion =
    (
      promocion: Promocion
    ) => {
      if (
        !puedeGestionarPromociones
      ) {
        return;
      }

      setMensaje(null);

      setPromoActual({
        ...promocion,

        fecha_inicio:
          promocion.fecha_inicio
            ?.split('T')[0] ||
          '',

        fecha_fin:
          promocion.fecha_fin
            ?.split('T')[0] ||
          '',
      });

      setModalPromocion(true);
    };

  const cerrarModalPromocion =
    () => {
      if (guardando) {
        return;
      }

      setModalPromocion(false);
      setPromoActual(null);
    };

  const guardarPromocion =
    async (
      e: FormEvent<HTMLFormElement>
    ) => {
      e.preventDefault();

      if (
        !promoActual ||
        !puedeGestionarPromociones
      ) {
        return;
      }

      if (
        !promoActual.nombre?.trim() ||
        !promoActual.descripcion?.trim() ||
        !promoActual.fecha_inicio ||
        !promoActual.fecha_fin
      ) {
        mostrarMensaje(
          'error',
          'Completa todos los campos obligatorios.'
        );

        return;
      }

      const descuento =
        Number(
          promoActual.descuento_porcentaje
        );

      if (
        Number.isNaN(
          descuento
        ) ||
        descuento < 0 ||
        descuento > 100
      ) {
        mostrarMensaje(
          'error',
          'El descuento debe estar entre 0 y 100.'
        );

        return;
      }

      if (
        new Date(
          promoActual.fecha_fin
        ) <
        new Date(
          promoActual.fecha_inicio
        )
      ) {
        mostrarMensaje(
          'error',
          'La fecha final no puede ser anterior a la fecha de inicio.'
        );

        return;
      }

      try {
        setGuardando(true);
        setMensaje(null);

        const editando =
          Boolean(
            promoActual.id
          );

        const payload = {
          nombre:
            promoActual.nombre.trim(),

          descripcion:
            promoActual.descripcion.trim(),

          descuento_porcentaje:
            descuento,

          fecha_inicio:
            promoActual.fecha_inicio,

          fecha_fin:
            promoActual.fecha_fin,

          activo:
            promoActual.activo ??
            true,
        };

        if (promoActual.id) {
          await api.put(
            `/admin/promociones/${promoActual.id}`,
            payload
          );
        } else {
          await api.post(
            '/admin/promociones',
            payload
          );
        }

        setModalPromocion(false);
        setPromoActual(null);

        await cargarDatos();

        mostrarMensaje(
          'success',
          editando
            ? 'Promoción actualizada correctamente.'
            : 'Promoción creada correctamente.'
        );
      } catch (err: any) {
        console.error(
          'Error guardando promoción:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            err.response?.data
              ?.errors?.[0]
              ?.msg ||
            'Error al guardar la promoción.'
        );
      } finally {
        setGuardando(false);
      }
    };

  /* =======================================================
     RECOMPENSAS
  ======================================================= */

  const abrirNuevaRecompensa =
    () => {
      if (
        !puedeGestionarRecompensas
      ) {
        return;
      }

      setMensaje(null);

      const primerProducto =
        productos.find(
          (producto) =>
            producto.disponible &&
            Number(
              producto.stock
            ) > 0
        ) ?? productos[0];

      setRecompensaActual({
        producto_id:
          primerProducto?.id,

        puntos_requeridos: 1,

        es_activo: true,

        limite_diario: null,

        limite_diario_cliente:
          null,

        limite_mensual_cliente:
          null,
      });

      setModalRecompensa(true);
    };

  const abrirEditarRecompensa =
    (
      recompensa: Recompensa
    ) => {
      if (
        !puedeGestionarRecompensas
      ) {
        return;
      }

      setMensaje(null);

      setRecompensaActual({
        id: recompensa.id,

        producto_id:
          recompensa.producto_id,

        puntos_requeridos:
          recompensa.puntos_requeridos,

        es_activo:
          recompensa.es_activo,

        limite_diario:
          recompensa.limite_diario,

        limite_diario_cliente:
          recompensa.limite_diario_cliente,

        limite_mensual_cliente:
          recompensa.limite_mensual_cliente,
      });

      setModalRecompensa(true);
    };

  const cerrarModalRecompensa =
    () => {
      if (guardando) {
        return;
      }

      setModalRecompensa(false);
      setRecompensaActual(null);
    };

  const normalizarLimite = (
    valor: number | null
  ): number | null => {
    if (
      valor === null ||
      Number(valor) <= 0
    ) {
      return null;
    }

    return Number(valor);
  };

  const guardarRecompensa =
    async (
      e: FormEvent<HTMLFormElement>
    ) => {
      e.preventDefault();

      if (
        !recompensaActual ||
        !puedeGestionarRecompensas
      ) {
        return;
      }

      if (
        !recompensaActual.producto_id
      ) {
        mostrarMensaje(
          'error',
          'Debes seleccionar un producto.'
        );

        return;
      }

      const puntos =
        Number(
          recompensaActual.puntos_requeridos
        );

      if (
        !Number.isInteger(
          puntos
        ) ||
        puntos < 1
      ) {
        mostrarMensaje(
          'error',
          'Los puntos requeridos deben ser un entero mayor que cero.'
        );

        return;
      }

      try {
        setGuardando(true);
        setMensaje(null);

        const editando =
          Boolean(
            recompensaActual.id
          );

        /*
         * El backend no permite
         * cambiar producto_id
         * al editar.
         */
        if (
          recompensaActual.id
        ) {
          await api.put(
            `/admin/recompensas/${recompensaActual.id}`,
            {
              puntos_requeridos:
                puntos,

              es_activo:
                recompensaActual.es_activo,

              limite_diario:
                normalizarLimite(
                  recompensaActual.limite_diario
                ),

              limite_diario_cliente:
                normalizarLimite(
                  recompensaActual.limite_diario_cliente
                ),

              limite_mensual_cliente:
                normalizarLimite(
                  recompensaActual.limite_mensual_cliente
                ),
            }
          );
        } else {
          await api.post(
            '/admin/recompensas',
            {
              producto_id:
                Number(
                  recompensaActual.producto_id
                ),

              puntos_requeridos:
                puntos,

              limite_diario:
                normalizarLimite(
                  recompensaActual.limite_diario
                ),

              limite_diario_cliente:
                normalizarLimite(
                  recompensaActual.limite_diario_cliente
                ),

              limite_mensual_cliente:
                normalizarLimite(
                  recompensaActual.limite_mensual_cliente
                ),
            }
          );
        }

        setModalRecompensa(false);
        setRecompensaActual(null);

        await cargarDatos();

        mostrarMensaje(
          'success',
          editando
            ? 'Recompensa actualizada correctamente.'
            : 'Recompensa creada correctamente.'
        );
      } catch (err: any) {
        console.error(
          'Error guardando recompensa:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            err.response?.data
              ?.errors?.[0]
              ?.msg ||
            'Error al guardar la recompensa.'
        );
      } finally {
        setGuardando(false);
      }
    };

  /* =======================================================
     DESACTIVAR RECOMPENSA
  ======================================================= */

  const solicitarDesactivarRecompensa =
    (
      recompensa: Recompensa
    ) => {
      if (
        !puedeGestionarRecompensas
      ) {
        return;
      }

      setMensaje(null);

      setRecompensaConfirmando(
        recompensa
      );
    };

  const cerrarConfirmacion =
    () => {
      if (
        desactivando !== null
      ) {
        return;
      }

      setRecompensaConfirmando(
        null
      );
    };

  const confirmarDesactivarRecompensa =
    async () => {
      if (
        !recompensaConfirmando ||
        !puedeGestionarRecompensas
      ) {
        return;
      }

      const recompensa =
        recompensaConfirmando;

      try {
        setDesactivando(
          recompensa.id
        );

        setMensaje(null);

        await api.delete(
          `/admin/recompensas/${recompensa.id}`
        );

        setRecompensas(
          (actuales) =>
            actuales.map(
              (item) =>
                item.id ===
                recompensa.id
                  ? {
                      ...item,
                      es_activo:
                        false,
                    }
                  : item
            )
        );

        setRecompensaConfirmando(
          null
        );

        mostrarMensaje(
          'success',
          `La recompensa de "${recompensa.nombre_producto}" fue desactivada correctamente.`
        );
      } catch (err: any) {
        console.error(
          'Error desactivando recompensa:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible desactivar la recompensa.'
        );
      } finally {
        setDesactivando(null);
      }
    };

  /* =======================================================
     FILTROS
  ======================================================= */

  const promocionesFiltradas =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      return promociones.filter(
        (promocion) => {
          const coincideBusqueda =
            !texto ||
            promocion.nombre
              ?.toLowerCase()
              .includes(texto) ||
            promocion.descripcion
              ?.toLowerCase()
              .includes(texto);

          const coincideEstado =
            filtroEstado ===
              'Todos' ||
            (filtroEstado ===
              'Activos' &&
              promocion.activo) ||
            (filtroEstado ===
              'Inactivos' &&
              !promocion.activo);

          return (
            coincideBusqueda &&
            coincideEstado
          );
        }
      );
    }, [
      promociones,
      busqueda,
      filtroEstado,
    ]);

  const recompensasFiltradas =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      return recompensas.filter(
        (recompensa) => {
          const coincideBusqueda =
            !texto ||
            recompensa.nombre_producto
              ?.toLowerCase()
              .includes(texto);

          const coincideEstado =
            filtroEstado ===
              'Todos' ||
            (filtroEstado ===
              'Activos' &&
              recompensa.es_activo) ||
            (filtroEstado ===
              'Inactivos' &&
              !recompensa.es_activo);

          return (
            coincideBusqueda &&
            coincideEstado
          );
        }
      );
    }, [
      recompensas,
      busqueda,
      filtroEstado,
    ]);

  const resumenActual =
    useMemo(() => {
      if (
        tabActual ===
        'promociones'
      ) {
        return {
          total:
            promociones.length,

          activas:
            promociones.filter(
              (p) => p.activo
            ).length,

          inactivas:
            promociones.filter(
              (p) => !p.activo
            ).length,
        };
      }

      return {
        total:
          recompensas.length,

        activas:
          recompensas.filter(
            (r) =>
              r.es_activo
          ).length,

        inactivas:
          recompensas.filter(
            (r) =>
              !r.es_activo
          ).length,
      };
    }, [
      tabActual,
      promociones,
      recompensas,
    ]);

  const formatearFecha = (
    fecha: string
  ) => {
    if (!fecha) {
      return 'Sin fecha';
    }

    const [
      year,
      month,
      day,
    ] =
      fecha
        .split('T')[0]
        .split('-');

    if (
      !year ||
      !month ||
      !day
    ) {
      return fecha;
    }

    return `${day}/${month}/${year}`;
  };

  const productoSeleccionado =
    productos.find(
      (producto) =>
        producto.id ===
        recompensaActual
          ?.producto_id
    );

  /* =======================================================
     SIN PERMISOS
  ======================================================= */

  if (
    tabsDisponibles.length ===
    0
  ) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={22}
            className="mt-0.5 flex-shrink-0 text-red-500"
          />

          <div>
            <h2 className="font-display text-lg font-semibold text-red-900">
              Acceso restringido
            </h2>

            <p className="mt-1 text-sm text-red-700">
              Tu cuenta no tiene
              permisos para consultar
              promociones ni
              recompensas.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="admin-page-title">
            Promociones y Recompensas
          </h1>
        </div>

        {puedeGestionarActual && (
          <button
            type="button"
            onClick={
              tabActual ===
              'promociones'
                ? abrirNuevaPromocion
                : abrirNuevaRecompensa
            }
            className="btn-primary w-fit cursor-pointer"
          >
            <Plus size={18} />

            {tabActual ===
            'promociones'
              ? 'Nueva promoción'
              : 'Nueva recompensa'}
          </button>
        )}
      </div>

      {/* MODO CONSULTA */}

      {!puedeGestionarActual && (
        <div className="flex items-start gap-3 rounded-2xl border border-coffee-200 bg-coffee-50 p-4 text-coffee-800">
          <Eye
            size={20}
            className="mt-0.5 flex-shrink-0"
          />

          <div>
            <p className="text-sm font-semibold">
              Modo consulta
            </p>
          </div>
        </div>
      )}

      {/* MENSAJE */}

      {mensaje && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            mensaje.tipo ===
            'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {mensaje.tipo ===
          'success' ? (
            <CheckCircle2
              size={20}
              className="mt-0.5 flex-shrink-0"
            />
          ) : (
            <AlertCircle
              size={20}
              className="mt-0.5 flex-shrink-0"
            />
          )}

          <div className="flex-1">
            <p className="font-semibold">
              {mensaje.tipo ===
              'success'
                ? 'Operación completada'
                : 'No fue posible completar la operación'}
            </p>

            <p className="mt-1 text-sm">
              {mensaje.texto}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setMensaje(null)
            }
            className="opacity-60 hover:opacity-100 cursor-pointer"
            aria-label="Cerrar mensaje"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* TABS SEGMENTADOS */}

      {tabsDisponibles.length > 1 && (
        <div className="inline-flex w-fit rounded-2xl border border-gray-200/80 bg-gray-100/80 p-1.5 shadow-inner">
          {puedeVerPromociones && (
            <button
              type="button"
              onClick={() => setTabActual('promociones')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                tabActual === 'promociones'
                  ? 'bg-white text-coffee-950 shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Gift size={16} />
              Promociones
            </button>
          )}

          {puedeVerRecompensas && (
            <button
              type="button"
              onClick={() => setTabActual('recompensas')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                tabActual === 'recompensas'
                  ? 'bg-white text-coffee-950 shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Award size={16} />
              Recompensas
            </button>
          )}
        </div>
      )}

      {/* RESUMEN */}

      <section className="grid gap-3 sm:grid-cols-3">
        <Summary
          label="Total"
          value={
            resumenActual.total
          }
          active={
            filtroEstado ===
            'Todos'
          }
          onClick={() =>
            setFiltroEstado(
              'Todos'
            )
          }
        />

        <Summary
          label="Activas"
          value={
            resumenActual.activas
          }
          active={
            filtroEstado ===
            'Activos'
          }
          onClick={() =>
            setFiltroEstado(
              'Activos'
            )
          }
          green
        />

        <Summary
          label="Inactivas"
          value={
            resumenActual.inactivas
          }
          active={
            filtroEstado ===
            'Inactivos'
          }
          onClick={() =>
            setFiltroEstado(
              'Inactivos'
            )
          }
          red
        />
      </section>

      {/* TABLA */}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(e) =>
                setBusqueda(
                  e.target.value
                )
              }
              placeholder={
                tabActual ===
                'promociones'
                  ? 'Buscar promoción...'
                  : 'Buscar producto recompensa...'
              }
              className="admin-search pl-10"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={
                filtroEstado
              }
              onChange={(e) =>
                setFiltroEstado(
                  e.target
                    .value as FiltroEstado
                )
              }
              className="admin-select"
            >
              <option value="Todos">
                Todos
              </option>

              <option value="Activos">
                Activos
              </option>

              <option value="Inactivos">
                Inactivos
              </option>
            </select>

            <button
              type="button"
              onClick={() =>
                void cargarDatos()
              }
              disabled={
                cargando
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
              title="Actualizar"
            >
              <RefreshCw
                size={16}
                className={
                  cargando
                    ? 'animate-spin'
                    : ''
                }
              />
            </button>
          </div>
        </div>

        {cargando ? (
          <div className="admin-scrollbar overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">Nombre</th>
                  <th className="px-6 py-4 font-semibold">Detalle</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-5"><div className="h-4 w-36 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-5"><div className="h-4 w-48 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-5"><div className="h-6 w-16 rounded-full bg-gray-200/70" /></td>
                    <td className="px-6 py-5 text-right"><div className="ml-auto h-8 w-16 rounded-xl bg-gray-200/70" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tabActual ===
          'promociones' ? (
          <PromocionesTable
            promociones={
              promocionesFiltradas
            }
            editar={
              abrirEditarPromocion
            }
            formatearFecha={
              formatearFecha
            }
            puedeGestionar={
              puedeGestionarPromociones
            }
          />
        ) : (
          <RecompensasTable
            recompensas={
              recompensasFiltradas
            }
            editar={
              abrirEditarRecompensa
            }
            desactivar={
              solicitarDesactivarRecompensa
            }
            puedeGestionar={
              puedeGestionarRecompensas
            }
          />
        )}
      </section>

      {/* =================================================
          MODAL PROMOCIÓN
      ================================================= */}

      {modalPromocion &&
        promoActual &&
        puedeGestionarPromociones && (
          <Modal
            title={
              promoActual.id
                ? 'Editar promoción'
                : 'Nueva promoción'
            }
            onClose={
              cerrarModalPromocion
            }
          >
            <form
              onSubmit={
                guardarPromocion
              }
              className="space-y-4"
            >
              <Field label="Nombre">
                <input
                  required
                  maxLength={150}
                  value={
                    promoActual.nombre ||
                    ''
                  }
                  onChange={(e) =>
                    setPromoActual({
                      ...promoActual,

                      nombre:
                        e.target
                          .value,
                    })
                  }
                  className="input-field"
                />
              </Field>

              <Field label="Descripción">
                <textarea
                  required
                  rows={3}
                  value={
                    promoActual.descripcion ||
                    ''
                  }
                  onChange={(e) =>
                    setPromoActual({
                      ...promoActual,

                      descripcion:
                        e.target
                          .value,
                    })
                  }
                  className="input-field resize-none"
                />
              </Field>

              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Descuento %">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    required
                    value={
                      promoActual.descuento_porcentaje ??
                      1
                    }
                    onChange={(e) =>
                      setPromoActual({
                        ...promoActual,

                        descuento_porcentaje:
                          Number(
                            e.target
                              .value
                          ),
                      })
                    }
                    className="input-field"
                  />
                </Field>

                <Field label="Fecha inicio">
                  <input
                    type="date"
                    required
                    value={
                      promoActual.fecha_inicio ||
                      ''
                    }
                    onChange={(e) =>
                      setPromoActual({
                        ...promoActual,

                        fecha_inicio:
                          e.target
                            .value,
                      })
                    }
                    className="input-field"
                  />
                </Field>

                <Field label="Fecha final">
                  <input
                    type="date"
                    required
                    min={
                      promoActual.fecha_inicio ||
                      undefined
                    }
                    value={
                      promoActual.fecha_fin ||
                      ''
                    }
                    onChange={(e) =>
                      setPromoActual({
                        ...promoActual,

                        fecha_fin:
                          e.target
                            .value,
                      })
                    }
                    className="input-field"
                  />
                </Field>
              </div>

              {promoActual.id && (
                <StatusSwitch
                  checked={
                    promoActual.activo ??
                    true
                  }
                  label="Promoción activa"
                  onChange={(
                    activo
                  ) =>
                    setPromoActual({
                      ...promoActual,
                      activo,
                    })
                  }
                />
              )}

              <ModalActions
                guardando={
                  guardando
                }
                onCancel={
                  cerrarModalPromocion
                }
              />
            </form>
          </Modal>
        )}

      {/* =================================================
          MODAL RECOMPENSA
      ================================================= */}

      {modalRecompensa &&
        recompensaActual &&
        puedeGestionarRecompensas && (
          <Modal
            title={
              recompensaActual.id
                ? 'Editar recompensa'
                : 'Nueva recompensa'
            }
            onClose={
              cerrarModalRecompensa
            }
          >
            <form
              onSubmit={
                guardarRecompensa
              }
              className="space-y-5"
            >
              <Field label="Producto de la recompensa">
                <select
                  required
                  disabled={Boolean(
                    recompensaActual.id
                  )}
                  value={
                    recompensaActual.producto_id ??
                    ''
                  }
                  onChange={(e) =>
                    setRecompensaActual({
                      ...recompensaActual,

                      producto_id:
                        Number(
                          e.target
                            .value
                        ),
                    })
                  }
                  className="input-field disabled:cursor-not-allowed disabled:bg-gray-100"
                >
                  <option value="">
                    Selecciona un
                    producto
                  </option>

                  {productos.map(
                    (producto) => (
                      <option
                        key={
                          producto.id
                        }
                        value={
                          producto.id
                        }
                      >
                        {
                          producto.nombre
                        }{' '}
                        — Stock{' '}
                        {
                          producto.stock
                        }
                      </option>
                    )
                  )}
                </select>

                {recompensaActual.id && (
                  <p className="mt-2 text-xs text-gray-400">
                    El producto asociado
                    no puede cambiarse
                    después de crear la
                    recompensa.
                  </p>
                )}

                {!recompensaActual.id &&
                  productos.length ===
                    0 && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      No hay productos
                      disponibles para
                      asociar a la
                      recompensa.
                    </p>
                  )}
              </Field>

              {productoSeleccionado && (
                <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                  {productoSeleccionado.imagen_url ? (
                    <img
                      src={
                        productoSeleccionado.imagen_url
                      }
                      alt={
                        productoSeleccionado.nombre
                      }
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white text-gray-300">
                      <ImageIcon
                        size={22}
                      />
                    </div>
                  )}

                  <div>
                    <p className="font-semibold text-gray-900">
                      {
                        productoSeleccionado.nombre
                      }
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Q
                      {Number(
                        productoSeleccionado.precio
                      ).toFixed(
                        2
                      )}
                      {' · '}
                      {
                        productoSeleccionado.stock
                      }{' '}
                      unidades
                    </p>

                    {!productoSeleccionado.disponible && (
                      <p className="mt-1 text-xs font-semibold text-red-500">
                        Producto
                        desactivado
                      </p>
                    )}

                    {Number(
                      productoSeleccionado.stock
                    ) <= 0 && (
                      <p className="mt-1 text-xs font-semibold text-red-500">
                        Producto sin
                        stock
                      </p>
                    )}
                  </div>
                </div>
              )}

              <Field label="Puntos requeridos">
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={
                    recompensaActual.puntos_requeridos
                  }
                  onChange={(e) =>
                    setRecompensaActual({
                      ...recompensaActual,

                      puntos_requeridos:
                        Number(
                          e.target
                            .value
                        ),
                    })
                  }
                  className="input-field"
                />
              </Field>

              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Límites de canje
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Déjalos vacíos si
                  no deseas establecer
                  un límite.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <LimitField
                  label="Global / día"
                  value={
                    recompensaActual.limite_diario
                  }
                  onChange={(
                    value
                  ) =>
                    setRecompensaActual({
                      ...recompensaActual,

                      limite_diario:
                        value,
                    })
                  }
                />

                <LimitField
                  label="Cliente / día"
                  value={
                    recompensaActual.limite_diario_cliente
                  }
                  onChange={(
                    value
                  ) =>
                    setRecompensaActual({
                      ...recompensaActual,

                      limite_diario_cliente:
                        value,
                    })
                  }
                />

                <LimitField
                  label="Cliente / mes"
                  value={
                    recompensaActual.limite_mensual_cliente
                  }
                  onChange={(
                    value
                  ) =>
                    setRecompensaActual({
                      ...recompensaActual,

                      limite_mensual_cliente:
                        value,
                    })
                  }
                />
              </div>

              {recompensaActual.id && (
                <StatusSwitch
                  checked={
                    recompensaActual.es_activo
                  }
                  label="Recompensa activa"
                  onChange={(
                    es_activo
                  ) =>
                    setRecompensaActual({
                      ...recompensaActual,

                      es_activo,
                    })
                  }
                />
              )}

              <ModalActions
                guardando={
                  guardando
                }
                onCancel={
                  cerrarModalRecompensa
                }
              />
            </form>
          </Modal>
        )}

      {/* =================================================
          CONFIRMACIÓN DESACTIVAR RECOMPENSA
      ================================================= */}

      {recompensaConfirmando &&
        puedeGestionarRecompensas && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500">
                <XCircle
                  size={23}
                />
              </div>

              <h3 className="text-xl font-bold text-gray-950">
                Desactivar recompensa
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                ¿Deseas desactivar la
                recompensa de{' '}
                <strong className="text-gray-800">
                  {
                    recompensaConfirmando.nombre_producto
                  }
                </strong>
                ? El historial de
                canjes anteriores se
                conservará.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={
                    cerrarConfirmacion
                  }
                  disabled={
                    desactivando !==
                    null
                  }
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void confirmarDesactivarRecompensa()
                  }
                  disabled={
                    desactivando !==
                    null
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {desactivando !==
                  null ? (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <XCircle
                      size={16}
                    />
                  )}

                  {desactivando !==
                  null
                    ? 'Desactivando...'
                    : 'Desactivar'}
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

/* =========================================================
   TABLA PROMOCIONES
========================================================= */

interface PromocionesTableProps {
  promociones: Promocion[];

  editar: (
    promocion: Promocion
  ) => void;

  formatearFecha: (
    fecha: string
  ) => string;

  puedeGestionar: boolean;
}

function PromocionesTable({
  promociones,
  editar,
  formatearFecha,
  puedeGestionar,
}: PromocionesTableProps) {
  if (!promociones.length) {
    return (
      <Empty text="No encontramos promociones." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[750px] animate-fade-in">
        <thead className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-400">
          <tr>
            <th className="px-6 py-4 font-semibold">
              Promoción
            </th>

            <th className="px-6 py-4 font-semibold">
              Descuento
            </th>

            <th className="px-6 py-4 font-semibold">
              Vigencia
            </th>

            <th className="px-6 py-4 font-semibold">
              Estado
            </th>

            {puedeGestionar && (
              <th className="px-6 py-4 text-right font-semibold">
                Acción
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {promociones.map(
            (promocion) => (
              <tr
                key={
                  promocion.id
                }
                className="hover:bg-gray-50/70"
              >
                <td className="px-6 py-5">
                  <p className="font-semibold text-gray-900">
                    {
                      promocion.nombre
                    }
                  </p>

                  <p className="mt-1 max-w-sm text-xs text-gray-400">
                    {
                      promocion.descripcion
                    }
                  </p>
                </td>

                <td className="px-6 py-5">
                  <span className="rounded-lg bg-coffee-50 px-3 py-1.5 font-bold text-coffee-700">
                    {Number(
                      promocion.descuento_porcentaje
                    )}
                    %
                  </span>
                </td>

                <td className="px-6 py-5 text-sm text-gray-500">
                  <span className="flex items-center gap-2">
                    <CalendarDays
                      size={15}
                    />

                    {formatearFecha(
                      promocion.fecha_inicio
                    )}

                    <span>—</span>

                    {formatearFecha(
                      promocion.fecha_fin
                    )}
                  </span>
                </td>

                <td className="px-6 py-5">
                  <Estado
                    activo={
                      promocion.activo
                    }
                  />
                </td>

                {puedeGestionar && (
                  <td className="px-6 py-5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        editar(
                          promocion
                        )
                      }
                      className="rounded-xl border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-coffee-700"
                      title="Editar promoción"
                    >
                      <Edit3
                        size={16}
                      />
                    </button>
                  </td>
                )}
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

/* =========================================================
   TABLA RECOMPENSAS
========================================================= */

interface RecompensasTableProps {
  recompensas: Recompensa[];

  editar: (
    recompensa: Recompensa
  ) => void;

  desactivar: (
    recompensa: Recompensa
  ) => void;

  puedeGestionar: boolean;
}

function RecompensasTable({
  recompensas,
  editar,
  desactivar,
  puedeGestionar,
}: RecompensasTableProps) {
  if (!recompensas.length) {
    return (
      <Empty text="No encontramos recompensas." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] animate-fade-in">
        <thead className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-400">
          <tr>
            <th className="px-6 py-4 font-semibold">
              Producto
            </th>

            <th className="px-6 py-4 font-semibold">
              Puntos
            </th>

            <th className="px-6 py-4 font-semibold">
              Stock
            </th>

            <th className="px-6 py-4 font-semibold">
              Límites
            </th>

            <th className="px-6 py-4 font-semibold">
              Estado
            </th>

            {puedeGestionar && (
              <th className="px-6 py-4 text-right font-semibold">
                Acciones
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {recompensas.map(
            (recompensa) => (
              <tr
                key={
                  recompensa.id
                }
                className="hover:bg-gray-50/70"
              >
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    {recompensa.imagen_url ? (
                      <img
                        src={
                          recompensa.imagen_url
                        }
                        alt={
                          recompensa.nombre_producto
                        }
                        className="h-12 w-12 rounded-xl border border-gray-100 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                        <Package
                          size={18}
                        />
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-gray-900">
                        {
                          recompensa.nombre_producto
                        }
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Precio normal Q
                        {Number(
                          recompensa.precio_producto
                        ).toFixed(
                          2
                        )}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-5">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5 font-bold text-amber-700">
                    <Award
                      size={14}
                    />

                    {
                      recompensa.puntos_requeridos
                    }{' '}
                    pts
                  </span>
                </td>

                <td className="px-6 py-5">
                  <span
                    className={
                      Number(
                        recompensa.stock_producto
                      ) <= 0
                        ? 'font-semibold text-red-600'
                        : 'font-semibold text-gray-700'
                    }
                  >
                    {
                      recompensa.stock_producto
                    }{' '}
                    uds.
                  </span>
                </td>

                <td className="px-6 py-5 text-xs text-gray-500">
                  <div className="space-y-1">
                    <p>
                      Día:{' '}
                      {recompensa.limite_diario ??
                        'Sin límite'}
                    </p>

                    <p>
                      Cliente/día:{' '}
                      {recompensa.limite_diario_cliente ??
                        'Sin límite'}
                    </p>

                    <p>
                      Cliente/mes:{' '}
                      {recompensa.limite_mensual_cliente ??
                        'Sin límite'}
                    </p>
                  </div>
                </td>

                <td className="px-6 py-5">
                  <Estado
                    activo={
                      recompensa.es_activo
                    }
                  />
                </td>

                {puedeGestionar && (
                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          editar(
                            recompensa
                          )
                        }
                        className="rounded-xl border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-coffee-700"
                        title="Editar recompensa"
                      >
                        <Edit3
                          size={16}
                        />
                      </button>

                      {recompensa.es_activo && (
                        <button
                          type="button"
                          onClick={() =>
                            desactivar(
                              recompensa
                            )
                          }
                          className="rounded-xl border border-red-100 p-2 text-red-500 hover:bg-red-50"
                          title="Desactivar recompensa"
                        >
                          <XCircle
                            size={16}
                          />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

/* =========================================================
   ESTADO
========================================================= */

interface EstadoProps {
  activo: boolean;
}

function Estado({
  activo,
}: EstadoProps) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
        activo
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-red-200 bg-red-50 text-red-600'
      }`}
    >
      {activo
        ? 'Activa'
        : 'Inactiva'}
    </span>
  );
}

/* =========================================================
   TAB BUTTON
========================================================= */

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  title: string;
  description: string;
}

function TabButton({
  active,
  onClick,
  icon,
  title,
  description,
}: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition-colors ${
        active
          ? 'border-coffee-300 bg-coffee-50'
          : 'border-gray-200 bg-white hover:bg-gray-50'
      }`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-coffee-600 text-white">
        {icon}
      </div>

      <div>
        <p className="font-semibold text-gray-900">
          {title}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          {description}
        </p>
      </div>
    </button>
  );
}

/* =========================================================
   SUMMARY
========================================================= */

interface SummaryProps {
  label: string;
  value: number;
  active: boolean;
  onClick: () => void;
  green?: boolean;
  red?: boolean;
}

function Summary({
  label,
  value,
  active,
  onClick,
}: SummaryProps) {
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
          <Gift size={18} />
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

/* =========================================================
   MODAL
========================================================= */

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

function Modal({
  title,
  onClose,
  children,
}: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
      <div className="admin-scrollbar max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
          <h2 className="text-xl font-bold text-gray-900">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FIELD
========================================================= */

interface FieldProps {
  label: string;
  children: ReactNode;
}

function Field({
  label,
  children,
}: FieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      {children}
    </div>
  );
}

/* =========================================================
   LIMIT FIELD
========================================================= */

interface LimitFieldProps {
  label: string;

  value:
    | number
    | null;

  onChange: (
    value: number | null
  ) => void;
}

function LimitField({
  label,
  value,
  onChange,
}: LimitFieldProps) {
  return (
    <Field label={label}>
      <input
        type="number"
        min="1"
        step="1"
        value={value ?? ''}
        placeholder="Sin límite"
        onChange={(e) => {
          const nuevoValor =
            e.target.value;

          onChange(
            nuevoValor === ''
              ? null
              : Number(
                  nuevoValor
                )
          );
        }}
        className="input-field"
      />
    </Field>
  );
}

/* =========================================================
   STATUS SWITCH
========================================================= */

interface StatusSwitchProps {
  checked: boolean;
  label: string;

  onChange: (
    checked: boolean
  ) => void;
}

function StatusSwitch({
  checked,
  label,
  onChange,
}: StatusSwitchProps) {
  return (
    <label className="flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 p-4">
      <div>
        <p className="font-semibold text-gray-800">
          {label}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Cambia la disponibilidad
          de este registro.
        </p>
      </div>

      <input
        type="checkbox"
        checked={checked}
        onChange={(e) =>
          onChange(
            e.target.checked
          )
        }
        className="h-5 w-5"
      />
    </label>
  );
}

/* =========================================================
   MODAL ACTIONS
========================================================= */

interface ModalActionsProps {
  guardando: boolean;
  onCancel: () => void;
}

function ModalActions({
  guardando,
  onCancel,
}: ModalActionsProps) {
  return (
    <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
      <button
        type="button"
        onClick={onCancel}
        disabled={guardando}
        className="btn-outline"
      >
        Cancelar
      </button>

      <button
        type="submit"
        disabled={guardando}
        className="btn-primary"
      >
        {guardando ? (
          <RefreshCw
            size={16}
            className="animate-spin"
          />
        ) : (
          <CheckCircle2
            size={16}
          />
        )}

        {guardando
          ? 'Guardando...'
          : 'Guardar'}
      </button>
    </div>
  );
}

/* =========================================================
   EMPTY
========================================================= */

interface EmptyProps {
  text: string;
}

function Empty({
  text,
}: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        <Gift size={22} />
      </div>

      <p className="mt-4 text-sm text-gray-400">
        {text}
      </p>
    </div>
  );
}
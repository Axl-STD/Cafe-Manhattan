import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';

import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  Layers3,
  Plus,
  RefreshCw,
  Search,
  Tags,
  X,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

/* =========================================================
   TIPOS
========================================================= */

interface Categoria {
  id: number;
  nombre: string;
  activo: boolean;
}

type FiltroEstado =
  | 'Todas'
  | 'Activas'
  | 'Inactivas';

type TipoMensaje =
  | 'success'
  | 'error';

interface Mensaje {
  tipo: TipoMensaje;
  texto: string;
}

/* =========================================================
   COMPONENTE
========================================================= */

export default function Categorias() {
  const { tienePermiso } = useAuth();

  const puedeGestionar =
    tienePermiso('gestionar_productos');

  const [categorias, setCategorias] =
    useState<Categoria[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [mensaje, setMensaje] =
    useState<Mensaje | null>(null);

  const [busqueda, setBusqueda] =
    useState('');

  const [
    filtroEstado,
    setFiltroEstado,
  ] =
    useState<FiltroEstado>(
      'Todas'
    );

  const [
    isModalOpen,
    setIsModalOpen,
  ] = useState(false);

  const [
    categoriaActual,
    setCategoriaActual,
  ] =
    useState<
      Partial<Categoria> | null
    >(null);

  const [guardando, setGuardando] =
    useState(false);

  /* =======================================================
     CARGA
  ======================================================= */

  useEffect(() => {
    void cargarCategorias();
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

  const cargarCategorias =
    async () => {
      try {
        if (categorias.length === 0) {
          setCargando(true);
        }
        setRecargando(true);
        setMensaje(null);

        const { data } =
          await api.get(
            '/admin/categorias'
          );

        setCategorias(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (err: any) {
        console.error(
          'Error cargando categorías:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible cargar las categorías.'
        );
      } finally {
        setCargando(false);
        setRecargando(false);
      }
    };

  /* =======================================================
     MODAL
  ======================================================= */

  const abrirModal = (
    categoria?: Categoria
  ) => {
    if (!puedeGestionar) {
      return;
    }

    setMensaje(null);

    if (categoria) {
      setCategoriaActual({
        ...categoria,
      });
    } else {
      setCategoriaActual({
        nombre: '',
        activo: true,
      });
    }

    setIsModalOpen(true);
  };

  const cerrarModal = () => {
    if (guardando) {
      return;
    }

    setIsModalOpen(false);
    setCategoriaActual(null);
  };

  /* =======================================================
     GUARDAR
  ======================================================= */

  const guardarCategoria =
    async (
      e: FormEvent
    ) => {
      e.preventDefault();

      if (
        !categoriaActual ||
        !puedeGestionar
      ) {
        return;
      }

      const nombre =
        categoriaActual.nombre?.trim();

      if (!nombre) {
        mostrarMensaje(
          'error',
          'Debes ingresar el nombre de la categoría.'
        );
        return;
      }

      try {
        setGuardando(true);
        setMensaje(null);

        const editando =
          Boolean(
            categoriaActual.id
          );

        const payload = {
          ...categoriaActual,
          nombre,
        };

        if (
          categoriaActual.id
        ) {
          await api.put(
            `/admin/categorias/${categoriaActual.id}`,
            payload
          );
        } else {
          await api.post(
            '/admin/categorias',
            payload
          );
        }

        setIsModalOpen(false);
        setCategoriaActual(null);

        await cargarCategorias();

        mostrarMensaje(
          'success',
          editando
            ? 'Categoría actualizada correctamente.'
            : 'Categoría creada correctamente.'
        );
      } catch (err: any) {
        console.error(
          'Error guardando categoría:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            err.response?.data
              ?.errors?.[0]?.msg ||
            'No fue posible guardar la categoría.'
        );
      } finally {
        setGuardando(false);
      }
    };

  /* =======================================================
     FILTROS
  ======================================================= */

  const categoriasFiltradas =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      return categorias.filter(
        (categoria) => {
          const coincideBusqueda =
            texto.length === 0 ||
            categoria.nombre
              ?.toLowerCase()
              .includes(texto) ||
            String(
              categoria.id
            ).includes(texto);

          const coincideEstado =
            filtroEstado ===
              'Todas' ||
            (filtroEstado ===
              'Activas' &&
              categoria.activo) ||
            (filtroEstado ===
              'Inactivas' &&
              !categoria.activo);

          return (
            coincideBusqueda &&
            coincideEstado
          );
        }
      );
    }, [
      categorias,
      busqueda,
      filtroEstado,
    ]);

  /* =======================================================
     RESUMEN
  ======================================================= */

  const resumen = useMemo(
    () => ({
      total:
        categorias.length,

      activas:
        categorias.filter(
          (categoria) =>
            categoria.activo
        ).length,

      inactivas:
        categorias.filter(
          (categoria) =>
            !categoria.activo
        ).length,
    }),
    [categorias]
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="space-y-6">
      {/* =================================================
          ENCABEZADO
      ================================================= */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Organización del menú
          </p>

          <h1 className="admin-page-title">
            Gestión de Categorías
          </h1>
        </div>

        {puedeGestionar && (
          <button
            type="button"
            onClick={() =>
              abrirModal()
            }
            className="btn-primary w-fit"
          >
            <Plus size={18} />

            Nueva categoría
          </button>
        )}
      </div>

      {/* =================================================
          MODO CONSULTA
      ================================================= */}

      {!puedeGestionar && (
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

      {/* =================================================
          MENSAJE
      ================================================= */}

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
            <p className="text-sm font-semibold">
              {mensaje.tipo ===
              'success'
                ? 'Operación completada'
                : 'No fue posible completar la operación'}
            </p>

            <p className="mt-1 text-sm opacity-90">
              {mensaje.texto}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setMensaje(null)
            }
            className="opacity-60 transition-opacity hover:opacity-100"
            aria-label="Cerrar mensaje"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* =================================================
          RESUMEN
      ================================================= */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* TOTAL */}

        <button
          type="button"
          onClick={() =>
            setFiltroEstado(
              'Todas'
            )
          }
          className={`group relative overflow-hidden rounded-3xl p-5 text-left transition-all cursor-pointer shadow-sm ${
            filtroEstado === 'Todas'
              ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
              : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                filtroEstado === 'Todas'
                  ? 'bg-white/10 text-white'
                  : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
              }`}
            >
              <Layers3 size={18} />
            </div>

            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                filtroEstado === 'Todas' ? 'text-coffee-300' : 'text-gray-400'
              }`}
            >
              Total
            </span>
          </div>

          <p className={`mt-4 font-display text-3xl font-bold tracking-tight ${filtroEstado === 'Todas' ? 'text-white' : 'text-gray-900'}`}>
            {resumen.total}
          </p>
        </button>

        {/* ACTIVAS */}

        <button
          type="button"
          onClick={() =>
            setFiltroEstado(
              'Activas'
            )
          }
          className={`group relative overflow-hidden rounded-3xl p-5 text-left transition-all cursor-pointer shadow-sm ${
            filtroEstado === 'Activas'
              ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
              : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                filtroEstado === 'Activas'
                  ? 'bg-white/10 text-white'
                  : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
              }`}
            >
              <CheckCircle2 size={18} />
            </div>

            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                filtroEstado === 'Activas' ? 'text-coffee-300' : 'text-gray-400'
              }`}
            >
              Activas
            </span>
          </div>

          <p className={`mt-4 font-display text-3xl font-bold tracking-tight ${filtroEstado === 'Activas' ? 'text-white' : 'text-gray-900'}`}>
            {resumen.activas}
          </p>
        </button>

        {/* INACTIVAS */}

        <button
          type="button"
          onClick={() =>
            setFiltroEstado(
              'Inactivas'
            )
          }
          className={`group relative overflow-hidden rounded-3xl p-5 text-left transition-all cursor-pointer shadow-sm ${
            filtroEstado === 'Inactivas'
              ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
              : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                filtroEstado === 'Inactivas'
                  ? 'bg-white/10 text-white'
                  : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
              }`}
            >
              <XCircle size={18} />
            </div>

            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                filtroEstado === 'Inactivas' ? 'text-coffee-300' : 'text-gray-400'
              }`}
            >
              Inactivas
            </span>
          </div>

          <p className={`mt-4 font-display text-3xl font-bold tracking-tight ${filtroEstado === 'Inactivas' ? 'text-white' : 'text-gray-900'}`}>
            {resumen.inactivas}
          </p>
        </button>
      </section>

      {/* =================================================
          CONTENIDO
      ================================================= */}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* HERRAMIENTAS */}

        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(e) =>
                setBusqueda(
                  e.target.value
                )
              }
              placeholder="Buscar categoría..."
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
              <option value="Todas">
                Todos los estados
              </option>

              <option value="Activas">
                Activas
              </option>

              <option value="Inactivas">
                Inactivas
              </option>
            </select>

            <button
              type="button"
              onClick={() =>
                void cargarCategorias()
              }
              disabled={
                cargando
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-800 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                size={16}
                className={
                  cargando
                    ? 'animate-spin'
                    : ''
                }
              />

              <span className="hidden sm:inline">
                Actualizar
              </span>
            </button>
          </div>
        </div>

        {/* TABLA */}

        <div className="admin-scrollbar overflow-x-auto">
          {cargando ? (
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="w-28 px-6 py-4 font-semibold">ID</th>
                  <th className="px-6 py-4 font-semibold">Categoría</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  {puedeGestionar && <th className="px-6 py-4 text-right font-semibold">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-5"><div className="h-4 w-12 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gray-200/70" />
                        <div className="h-4 w-32 rounded bg-gray-200/70" />
                      </div>
                    </td>
                    <td className="px-6 py-5"><div className="h-6 w-16 rounded-full bg-gray-200/70" /></td>
                    {puedeGestionar && <td className="px-6 py-5 text-right"><div className="ml-auto h-8 w-16 rounded-xl bg-gray-200/70" /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : categoriasFiltradas.length >
            0 ? (
            <table className="w-full min-w-[650px] text-left animate-fade-in">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="w-28 px-6 py-4 font-semibold">
                    ID
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Categoría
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
                {categoriasFiltradas.map(
                  (categoria) => (
                    <tr
                      key={
                        categoria.id
                      }
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-5">
                        <span className="font-mono text-xs font-medium text-gray-400">
                          #
                          {
                            categoria.id
                          }
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coffee-50 text-coffee-700">
                            <Tags
                              size={
                                17
                              }
                            />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {
                                categoria.nombre
                              }
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        {categoria.activo ? (
                          <span className="inline-flex items-center rounded-full border border-coffee-200 bg-coffee-50 px-2.5 py-1 text-xs font-semibold text-coffee-800">
                            Activa
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                            Inactiva
                          </span>
                        )}
                      </td>

                      {puedeGestionar && (
                        <td className="px-6 py-5">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                abrirModal(
                                  categoria
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition-colors hover:border-coffee-200 hover:bg-coffee-50 hover:text-coffee-900"
                            >
                              Editar
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                )}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <Tags
                  size={23}
                />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No encontramos
                categorías
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-400">
                No existen categorías
                que coincidan con la
                búsqueda o el filtro
                seleccionado.
              </p>

              {(busqueda ||
                filtroEstado !==
                  'Todas') && (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('');

                    setFiltroEstado(
                      'Todas'
                    );
                  }}
                  className="mt-4 text-sm font-semibold text-coffee-700 hover:text-coffee-800"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>

        {!cargando &&
          categoriasFiltradas.length >
            0 && (
            <div className="border-t border-gray-100 px-6 py-3.5">
              <p className="text-xs text-gray-400">
                Mostrando{' '}
                {
                  categoriasFiltradas.length
                }{' '}
                de{' '}
                {
                  categorias.length
                }{' '}
                categorías
              </p>
            </div>
          )}
      </section>

      {/* =================================================
          MODAL
      ================================================= */}

      {isModalOpen &&
        categoriaActual &&
        puedeGestionar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                    {categoriaActual.id
                      ? 'Editar información'
                      : 'Organización del menú'}
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    {categoriaActual.id
                      ? 'Editar categoría'
                      : 'Nueva categoría'}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={
                    cerrarModal
                  }
                  disabled={
                    guardando
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                  aria-label="Cerrar"
                >
                  <X
                    size={20}
                  />
                </button>
              </div>

              <form
                onSubmit={
                  guardarCategoria
                }
                className="space-y-5 p-6"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Nombre de la
                    categoría
                  </label>

                  <input
                    type="text"
                    required
                    autoFocus
                    value={
                      categoriaActual.nombre ||
                      ''
                    }
                    onChange={(e) => {
                      setCategoriaActual(
                        {
                          ...categoriaActual,

                          nombre:
                            e
                              .target
                              .value,
                        }
                      );

                      setMensaje(
                        null
                      );
                    }}
                    placeholder="Ej. Bebidas calientes"
                    className="input-field"
                  />

                  <p className="mt-2 text-xs text-gray-400">
                    Utiliza un nombre
                    corto y fácil de
                    identificar.
                  </p>
                </div>

                {categoriaActual.id && (
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                    <label className="flex cursor-pointer items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          Categoría
                          activa
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-gray-400">
                          Las categorías
                          activas pueden
                          mostrarse dentro
                          del menú
                          disponible para
                          clientes.
                        </p>
                      </div>

                      <div className="relative mt-0.5">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={
                            categoriaActual.activo ??
                            true
                          }
                          onChange={(
                            e
                          ) =>
                            setCategoriaActual(
                              {
                                ...categoriaActual,

                                activo:
                                  e
                                    .target
                                    .checked,
                              }
                            )
                          }
                        />

                        <div className="h-6 w-11 rounded-full bg-gray-300 transition-colors peer-checked:bg-coffee-600" />

                        <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
                      </div>
                    </label>
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={
                      cerrarModal
                    }
                    disabled={
                      guardando
                    }
                    className="btn-outline"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    disabled={
                      guardando
                    }
                    className="btn-primary min-w-[150px]"
                  >
                    {guardando ? (
                      <>
                        <RefreshCw
                          size={
                            16
                          }
                          className="animate-spin"
                        />

                        Guardando...
                      </>
                    ) : categoriaActual.id ? (
                      <>
                        <CheckCircle2
                          size={
                            16
                          }
                        />

                        Guardar cambios
                      </>
                    ) : (
                      <>
                        <Plus
                          size={
                            16
                          }
                        />

                        Crear categoría
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}
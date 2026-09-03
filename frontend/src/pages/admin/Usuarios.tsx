import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import {
  AlertCircle,
  Award,
  CheckCircle2,
  Eye,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShieldBan,
  User,
  Users as UsersIcon,
  X,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

/* =========================================================
   TIPOS
========================================================= */

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  rol: string;
  puntos: number;
  activo: boolean;
  created_at: string;
}

type FiltroEstado =
  | 'Todos'
  | 'Activos'
  | 'Suspendidos';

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

export default function Usuarios() {
  const { tienePermiso } = useAuth();

  const puedeGestionar =
    tienePermiso('gestionar_usuarios');

  const [usuarios, setUsuarios] =
    useState<Usuario[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [mensaje, setMensaje] =
    useState<Mensaje | null>(null);

  const [actualizando, setActualizando] =
    useState<number | null>(null);

  const [busqueda, setBusqueda] =
    useState('');

  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>('Todos');

  const [
    usuarioConfirmando,
    setUsuarioConfirmando,
  ] = useState<Usuario | null>(null);

  /* =======================================================
     CARGA
  ======================================================= */

  useEffect(() => {
    void cargarUsuarios();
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

  const cargarUsuarios = async () => {
    try {
      if (usuarios.length === 0) {
        setCargando(true);
      }
      setRecargando(true);
      setMensaje(null);

      const { data } =
        await api.get(
          '/admin/usuarios'
        );

      setUsuarios(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (err: any) {
      console.error(
        'Error cargando usuarios:',
        err
      );

      mostrarMensaje(
        'error',
        err.response?.data?.error ||
          'No fue posible cargar la lista de clientes.'
      );
    } finally {
      setCargando(false);
      setRecargando(false);
    }
  };

  /* =======================================================
     ESTADO
  ======================================================= */

  const solicitarCambioEstado = (
    usuario: Usuario
  ) => {
    if (!puedeGestionar) {
      return;
    }

    setMensaje(null);
    setUsuarioConfirmando(usuario);
  };

  const cerrarConfirmacion = () => {
    if (actualizando !== null) {
      return;
    }

    setUsuarioConfirmando(null);
  };

  const cambiarEstado = async () => {
    if (
      !usuarioConfirmando ||
      !puedeGestionar
    ) {
      return;
    }

    const usuario =
      usuarioConfirmando;

    const nuevoEstado =
      !usuario.activo;

    const accion =
      nuevoEstado
        ? 'activar'
        : 'suspender';

    try {
      setActualizando(usuario.id);
      setMensaje(null);

      await api.put(
        `/admin/usuarios/${usuario.id}/estado`,
        {
          activo: nuevoEstado,
        }
      );

      setUsuarios(
        (actuales) =>
          actuales.map((item) =>
            item.id === usuario.id
              ? {
                  ...item,
                  activo:
                    nuevoEstado,
                }
              : item
          )
      );

      setUsuarioConfirmando(null);

      mostrarMensaje(
        'success',
        nuevoEstado
          ? `La cuenta de ${usuario.nombre} fue activada correctamente.`
          : `La cuenta de ${usuario.nombre} fue suspendida correctamente.`
      );
    } catch (err: any) {
      console.error(
        'Error actualizando usuario:',
        err
      );

      mostrarMensaje(
        'error',
        err.response?.data?.error ||
          `No fue posible ${accion} el cliente.`
      );
    } finally {
      setActualizando(null);
    }
  };

  /* =======================================================
     FILTROS
  ======================================================= */

  const usuariosFiltrados =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      return usuarios.filter(
        (usuario) => {
          const coincideBusqueda =
            texto.length === 0 ||
            usuario.nombre
              ?.toLowerCase()
              .includes(texto) ||
            usuario.email
              ?.toLowerCase()
              .includes(texto) ||
            usuario.telefono
              ?.toLowerCase()
              .includes(texto) ||
            String(
              usuario.id
            ).includes(texto);

          const coincideEstado =
            filtroEstado ===
              'Todos' ||
            (filtroEstado ===
              'Activos' &&
              usuario.activo) ||
            (filtroEstado ===
              'Suspendidos' &&
              !usuario.activo);

          return (
            coincideBusqueda &&
            coincideEstado
          );
        }
      );
    }, [
      usuarios,
      busqueda,
      filtroEstado,
    ]);

  /* =======================================================
     RESUMEN
  ======================================================= */

  const resumen = useMemo(() => {
    const activos =
      usuarios.filter(
        (usuario) =>
          usuario.activo
      ).length;

    const suspendidos =
      usuarios.filter(
        (usuario) =>
          !usuario.activo
      ).length;

    const puntosTotales =
      usuarios.reduce(
        (total, usuario) =>
          total +
          Number(
            usuario.puntos ||
              0
          ),
        0
      );

    return {
      total:
        usuarios.length,
      activos,
      suspendidos,
      puntosTotales,
    };
  }, [usuarios]);

  /* =======================================================
     FORMATO
  ======================================================= */

  const formatearFecha = (
    fecha: string
  ) => {
    if (!fecha) {
      return 'Sin fecha';
    }

    const parsed =
      new Date(fecha);

    if (
      Number.isNaN(
        parsed.getTime()
      )
    ) {
      return 'Sin fecha';
    }

    return parsed.toLocaleDateString(
      'es-GT',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }
    );
  };

  const obtenerIniciales = (
    nombre: string
  ) => {
    if (!nombre) {
      return 'U';
    }

    return nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) =>
        parte.charAt(0)
      )
      .join('')
      .toUpperCase();
  };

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
            Clientes
          </p>

          <h1 className="admin-page-title">
            Usuarios Registrados
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            void cargarUsuarios()
          }
          disabled={recargando || cargando}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              recargando || cargando
                ? 'animate-spin'
                : ''
            }
          />

          Actualizar
        </button>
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

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* TOTAL */}

        <button
          type="button"
          onClick={() =>
            setFiltroEstado(
              'Todos'
            )
          }
          className={`group relative overflow-hidden rounded-3xl p-5 text-left transition-all cursor-pointer shadow-sm ${
            filtroEstado === 'Todos'
              ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
              : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                filtroEstado === 'Todos'
                  ? 'bg-white/10 text-white'
                  : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
              }`}
            >
              <UsersIcon size={18} />
            </div>

            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                filtroEstado === 'Todos' ? 'text-coffee-300' : 'text-gray-400'
              }`}
            >
              Total
            </span>
          </div>

          <p className={`mt-4 font-display text-3xl font-bold tracking-tight ${filtroEstado === 'Todos' ? 'text-white' : 'text-gray-900'}`}>
            {resumen.total}
          </p>
        </button>

        {/* ACTIVOS */}

        <button
          type="button"
          onClick={() =>
            setFiltroEstado(
              'Activos'
            )
          }
          className={`group relative overflow-hidden rounded-3xl p-5 text-left transition-all cursor-pointer shadow-sm ${
            filtroEstado === 'Activos'
              ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
              : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                filtroEstado === 'Activos'
                  ? 'bg-white/10 text-white'
                  : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
              }`}
            >
              <CheckCircle2 size={18} />
            </div>

            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                filtroEstado === 'Activos' ? 'text-coffee-300' : 'text-gray-400'
              }`}
            >
              Activos
            </span>
          </div>

          <p className={`mt-4 font-display text-3xl font-bold tracking-tight ${filtroEstado === 'Activos' ? 'text-white' : 'text-gray-900'}`}>
            {resumen.activos}
          </p>
        </button>

        {/* SUSPENDIDOS */}

        <button
          type="button"
          onClick={() =>
            setFiltroEstado(
              'Suspendidos'
            )
          }
          className={`group relative overflow-hidden rounded-3xl p-5 text-left transition-all cursor-pointer shadow-sm ${
            filtroEstado === 'Suspendidos'
              ? 'bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800'
              : 'border border-gray-200/80 bg-white hover:border-coffee-200 hover:shadow-md'
          }`}
        >
          <div className="flex items-center justify-between">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-transform group-hover:scale-105 ${
                filtroEstado === 'Suspendidos'
                  ? 'bg-white/10 text-white'
                  : 'bg-coffee-50 text-coffee-800 border border-coffee-100/60'
              }`}
            >
              <ShieldBan size={18} />
            </div>

            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                filtroEstado === 'Suspendidos' ? 'text-coffee-300' : 'text-gray-400'
              }`}
            >
              Suspendidos
            </span>
          </div>

          <p className={`mt-4 font-display text-3xl font-bold tracking-tight ${filtroEstado === 'Suspendidos' ? 'text-white' : 'text-gray-900'}`}>
            {resumen.suspendidos}
          </p>
        </button>

        {/* PUNTOS */}

        <div className="group relative overflow-hidden rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm hover:border-coffee-200 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-coffee-50 text-coffee-800 border border-coffee-100/60 transition-transform group-hover:scale-105">
              <Award size={18} />
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Puntos Total
            </span>
          </div>

          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-gray-900">
            {resumen.puntosTotales.toLocaleString()}
          </p>
        </div>
      </section>

      {/* =================================================
          TABLA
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
              placeholder="Buscar por nombre, correo o teléfono..."
              className="admin-search pl-10"
            />
          </div>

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
              Todos los usuarios
            </option>

            <option value="Activos">
              Usuarios activos
            </option>

            <option value="Suspendidos">
              Usuarios suspendidos
            </option>
          </select>
        </div>

        {/* CONTENIDO */}

        <div className="admin-scrollbar overflow-x-auto">
          {cargando ? (
            <table className="w-full min-w-[1100px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">Cliente</th>
                  <th className="px-6 py-4 font-semibold">Contacto</th>
                  <th className="px-6 py-4 font-semibold">Puntos</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="h-11 w-11 rounded-full bg-gray-200/70" />
                        <div className="space-y-2">
                          <div className="h-4 w-32 rounded bg-gray-200/70" />
                          <div className="h-3 w-40 rounded bg-gray-100" />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="space-y-2">
                        <div className="h-4 w-36 rounded bg-gray-200/70" />
                        <div className="h-3 w-24 rounded bg-gray-100" />
                      </div>
                    </td>
                    <td className="px-6 py-5"><div className="h-6 w-20 rounded-lg bg-gray-200/70" /></td>
                    <td className="px-6 py-5"><div className="h-6 w-16 rounded-full bg-gray-200/70" /></td>
                    <td className="px-6 py-5 text-right"><div className="ml-auto h-8 w-24 rounded-xl bg-gray-200/70" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : usuariosFiltrados.length >
            0 ? (
            <table className="w-full min-w-[1100px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">
                    Cliente
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Contacto
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Puntos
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
                {usuariosFiltrados.map(
                  (usuario) => {
                    const estaActualizando =
                      actualizando ===
                      usuario.id;

                    return (
                      <tr
                        key={
                          usuario.id
                        }
                        className="transition-colors hover:bg-gray-50/70"
                      >
                        {/* CLIENTE */}

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-coffee-100 font-display text-sm font-bold text-coffee-700">
                              {obtenerIniciales(
                                usuario.nombre
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate font-semibold text-gray-900">
                                {
                                  usuario.nombre
                                }
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                Cliente #
                                {
                                  usuario.id
                                }{' '}
                                ·{' '}
                                {formatearFecha(
                                  usuario.created_at
                                )}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* CONTACTO */}

                        <td className="px-6 py-5">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Mail
                                size={
                                  14
                                }
                                className="flex-shrink-0 text-gray-400"
                              />

                              <span className="max-w-[260px] truncate">
                                {
                                  usuario.email
                                }
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Phone
                                size={
                                  14
                                }
                                className="flex-shrink-0 text-gray-400"
                              />

                              <span>
                                {usuario.telefono ||
                                  'Sin teléfono'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* PUNTOS */}

                        <td className="px-6 py-5">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-coffee-200/60 bg-coffee-50 px-3 py-1.5 text-sm font-bold text-coffee-800">
                            {Number(
                              usuario.puntos ||
                                0
                            ).toLocaleString()}{' '}
                            pts
                          </span>
                        </td>

                        {/* ESTADO */}

                        <td className="px-6 py-5">
                          {usuario.activo ? (
                            <span className="inline-flex items-center rounded-full border border-coffee-200 bg-coffee-50 px-2.5 py-1 text-xs font-semibold text-coffee-800">
                              Activo
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
                              Suspendido
                            </span>
                          )}
                        </td>

                        {/* ACCIONES */}

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/admin/usuarios/${usuario.id}`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 transition-colors hover:border-coffee-200 hover:bg-coffee-50 hover:text-coffee-900"
                              title="Ver detalle del cliente"
                            >
                              Ver detalle
                            </Link>

                            {puedeGestionar && (
                              <button
                                type="button"
                                disabled={
                                  estaActualizando
                                }
                                onClick={() =>
                                  solicitarCambioEstado(
                                    usuario
                                  )
                                }
                                className={`inline-flex min-w-[118px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                  usuario.activo
                                    ? 'border-red-100 bg-white text-red-500 hover:bg-red-50 hover:text-red-600'
                                    : 'border-emerald-200 bg-white text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700'
                                }`}
                              >
                                {estaActualizando ? (
                                  <RefreshCw
                                    size={
                                      14
                                    }
                                    className="animate-spin"
                                  />
                                ) : usuario.activo ? (
                                  <ShieldBan
                                    size={
                                      15
                                    }
                                  />
                                ) : (
                                  <CheckCircle2
                                    size={
                                      15
                                    }
                                  />
                                )}

                                {estaActualizando
                                  ? 'Procesando'
                                  : usuario.activo
                                    ? 'Suspender'
                                    : 'Activar'}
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
                <User
                  size={23}
                />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No encontramos
                usuarios
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-400">
                No existen clientes
                que coincidan con la
                búsqueda o el estado
                seleccionado.
              </p>

              {(busqueda ||
                filtroEstado !==
                  'Todos') && (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('');

                    setFiltroEstado(
                      'Todos'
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
          usuariosFiltrados.length >
            0 && (
            <div className="flex items-center justify-between border-t border-gray-100 px-6 py-3.5">
              <p className="text-xs text-gray-400">
                Mostrando{' '}
                {
                  usuariosFiltrados.length
                }{' '}
                de{' '}
                {
                  usuarios.length
                }{' '}
                clientes
              </p>

              <p className="hidden text-xs text-gray-400 sm:block">
                {puedeGestionar
                  ? 'Administración de cuentas'
                  : 'Consulta de cuentas'}
              </p>
            </div>
          )}
      </section>

      {/* =================================================
          CONFIRMACIÓN DE ESTADO
      ================================================= */}

      {usuarioConfirmando &&
        puedeGestionar && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
              <div
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
                  usuarioConfirmando.activo
                    ? 'bg-red-50 text-red-500'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {usuarioConfirmando.activo ? (
                  <ShieldBan
                    size={23}
                  />
                ) : (
                  <CheckCircle2
                    size={23}
                  />
                )}
              </div>

              <h3 className="text-xl font-bold text-gray-950">
                {usuarioConfirmando.activo
                  ? 'Suspender cuenta'
                  : 'Reactivar cuenta'}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                {usuarioConfirmando.activo
                  ? 'La cuenta de '
                  : 'Se reactivará la cuenta de '}

                <strong className="text-gray-800">
                  {
                    usuarioConfirmando.nombre
                  }
                </strong>

                {usuarioConfirmando.activo
                  ? '. El cliente no podrá iniciar sesión mientras permanezca suspendido.'
                  : ' y podrá volver a utilizar la plataforma normalmente.'}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={
                    cerrarConfirmacion
                  }
                  disabled={
                    actualizando !==
                    null
                  }
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                  Volver
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void cambiarEstado()
                  }
                  disabled={
                    actualizando !==
                    null
                  }
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50 ${
                    usuarioConfirmando.activo
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {actualizando !==
                  null ? (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  ) : usuarioConfirmando.activo ? (
                    <ShieldBan
                      size={16}
                    />
                  ) : (
                    <CheckCircle2
                      size={16}
                    />
                  )}

                  {actualizando !==
                  null
                    ? 'Procesando...'
                    : usuarioConfirmando.activo
                      ? 'Suspender'
                      : 'Reactivar'}
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
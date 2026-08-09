import { useEffect, useMemo, useState } from 'react';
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

type FiltroEstado = 'Todos' | 'Activos' | 'Suspendidos';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [actualizando, setActualizando] =
    useState<number | null>(null);

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>('Todos');

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      setError('');

      const { data } = await api.get('/admin/usuarios');

      setUsuarios(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Error cargando usuarios:', err);

      setError(
        err.response?.data?.error ||
          'No fue posible cargar la lista de clientes.'
      );
    } finally {
      setCargando(false);
    }
  };

  const cambiarEstado = async (usuario: Usuario) => {
    const accion = usuario.activo ? 'suspender' : 'activar';

    const confirmar = window.confirm(
      `¿Seguro que deseas ${accion} a ${usuario.nombre}?`
    );

    if (!confirmar) return;

    try {
      setActualizando(usuario.id);
      setError('');

      const nuevoEstado = !usuario.activo;

      await api.put(
        `/admin/usuarios/${usuario.id}/estado`,
        {
          activo: nuevoEstado,
        }
      );

      setUsuarios((actuales) =>
        actuales.map((item) =>
          item.id === usuario.id
            ? {
                ...item,
                activo: nuevoEstado,
              }
            : item
        )
      );
    } catch (err: any) {
      console.error('Error actualizando usuario:', err);

      setError(
        err.response?.data?.error ||
          `No fue posible ${accion} el cliente.`
      );
    } finally {
      setActualizando(null);
    }
  };

  const usuariosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return usuarios.filter((usuario) => {
      const coincideBusqueda =
        texto.length === 0 ||
        usuario.nombre?.toLowerCase().includes(texto) ||
        usuario.email?.toLowerCase().includes(texto) ||
        usuario.telefono?.toLowerCase().includes(texto) ||
        String(usuario.id).includes(texto);

      const coincideEstado =
        filtroEstado === 'Todos' ||
        (filtroEstado === 'Activos' && usuario.activo) ||
        (filtroEstado === 'Suspendidos' && !usuario.activo);

      return coincideBusqueda && coincideEstado;
    });
  }, [usuarios, busqueda, filtroEstado]);

  const resumen = useMemo(() => {
    const activos = usuarios.filter(
      (usuario) => usuario.activo
    ).length;

    const suspendidos = usuarios.filter(
      (usuario) => !usuario.activo
    ).length;

    const puntosTotales = usuarios.reduce(
      (total, usuario) =>
        total + Number(usuario.puntos || 0),
      0
    );

    return {
      total: usuarios.length,
      activos,
      suspendidos,
      puntosTotales,
    };
  }, [usuarios]);

  const formatearFecha = (fecha: string) => {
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

  const obtenerIniciales = (nombre: string) => {
    if (!nombre) return 'U';

    return nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte.charAt(0))
      .join('')
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Clientes
          </p>

          <h1 className="admin-page-title">
            Usuarios Registrados
          </h1>

          <p className="admin-page-description">
            Consulta los clientes de la plataforma, sus puntos y
            administra el estado de sus cuentas.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarUsuarios}
          disabled={cargando}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={cargando ? 'animate-spin' : ''}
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
              No fue posible completar la operación
            </p>

            <p className="mt-1 text-sm text-red-600">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setError('')}
            className="text-red-400 transition-colors hover:text-red-700"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Resumen */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setFiltroEstado('Todos')}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
            filtroEstado === 'Todos'
              ? 'border-coffee-300 bg-coffee-50'
              : 'border-gray-200 bg-white hover:border-coffee-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coffee-50 text-coffee-700">
              <UsersIcon size={18} />
            </div>

            <span className="text-xs font-medium text-gray-400">
              Total
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.total}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Clientes registrados
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFiltroEstado('Activos')}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
            filtroEstado === 'Activos'
              ? 'border-emerald-300 bg-emerald-50'
              : 'border-gray-200 bg-white hover:border-emerald-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={18} />
            </div>

            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.activos}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Cuentas activas
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFiltroEstado('Suspendidos')}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
            filtroEstado === 'Suspendidos'
              ? 'border-red-300 bg-red-50'
              : 'border-gray-200 bg-white hover:border-red-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500">
              <ShieldBan size={18} />
            </div>

            <span className="h-2 w-2 rounded-full bg-red-400" />
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.suspendidos}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Cuentas suspendidas
          </p>
        </button>

        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Award size={18} />
            </div>

            <span className="text-xs font-medium text-gray-400">
              Fidelidad
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.puntosTotales.toLocaleString()}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Puntos acumulados
          </p>
        </div>
      </section>

      {/* Tabla */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Herramientas */}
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
                setBusqueda(e.target.value)
              }
              placeholder="Buscar por nombre, correo o teléfono..."
              className="admin-search pl-10"
            />
          </div>

          <select
            value={filtroEstado}
            onChange={(e) =>
              setFiltroEstado(
                e.target.value as FiltroEstado
              )
            }
            className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-600 outline-none transition-all focus:border-coffee-300 focus:bg-white focus:ring-2 focus:ring-coffee-500/10"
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

        <div className="admin-scrollbar overflow-x-auto">
          {cargando ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : usuariosFiltrados.length > 0 ? (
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
                {usuariosFiltrados.map((usuario) => {
                  const estaActualizando =
                    actualizando === usuario.id;

                  return (
                    <tr
                      key={usuario.id}
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      {/* Cliente */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-coffee-100 font-display text-sm font-bold text-coffee-700">
                            {obtenerIniciales(
                              usuario.nombre
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-gray-900">
                              {usuario.nombre}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              Cliente #{usuario.id} ·{' '}
                              {formatearFecha(
                                usuario.created_at
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contacto */}
                      <td className="px-6 py-5">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail
                              size={14}
                              className="flex-shrink-0 text-gray-400"
                            />

                            <span className="max-w-[260px] truncate">
                              {usuario.email}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Phone
                              size={14}
                              className="flex-shrink-0 text-gray-400"
                            />

                            <span>
                              {usuario.telefono ||
                                'Sin teléfono'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Puntos */}
                      <td className="px-6 py-5">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700">
                          <Award size={14} />

                          {Number(
                            usuario.puntos || 0
                          ).toLocaleString()}{' '}
                          pts
                        </span>
                      </td>

                      {/* Estado */}
                      <td className="px-6 py-5">
                        {usuario.activo ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                            Suspendido
                          </span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/usuarios/${usuario.id}`}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-500 transition-colors hover:border-coffee-200 hover:bg-coffee-50 hover:text-coffee-700"
                            title="Ver detalle del cliente"
                          >
                            <Eye size={15} />
                            Ver detalle
                          </Link>

                          <button
                            type="button"
                            disabled={estaActualizando}
                            onClick={() =>
                              cambiarEstado(usuario)
                            }
                            className={`inline-flex min-w-[118px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                              usuario.activo
                                ? 'border-red-100 bg-white text-red-500 hover:bg-red-50 hover:text-red-600'
                                : 'border-emerald-200 bg-white text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                          >
                            {estaActualizando ? (
                              <RefreshCw
                                size={14}
                                className="animate-spin"
                              />
                            ) : usuario.activo ? (
                              <ShieldBan size={15} />
                            ) : (
                              <CheckCircle2 size={15} />
                            )}

                            {estaActualizando
                              ? 'Procesando'
                              : usuario.activo
                                ? 'Suspender'
                                : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <User size={23} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No encontramos usuarios
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-400">
                No existen clientes que coincidan con la
                búsqueda o el estado seleccionado.
              </p>

              {(busqueda ||
                filtroEstado !== 'Todos') && (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('');
                    setFiltroEstado('Todos');
                  }}
                  className="mt-4 text-sm font-semibold text-coffee-700 hover:text-coffee-800"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>

        {!cargando && usuariosFiltrados.length > 0 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-6 py-3.5">
            <p className="text-xs text-gray-400">
              Mostrando {usuariosFiltrados.length} de{' '}
              {usuarios.length} clientes
            </p>

            <p className="hidden text-xs text-gray-400 sm:block">
              Administración de cuentas
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
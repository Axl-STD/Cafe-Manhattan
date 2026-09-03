import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ClipboardList,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react';

import api from '../../api/axios';

interface RegistroBitacora {
  id: number;
  accion: string;
  detalle: string;
  created_at: string;
  admin: string;
}

export default function AdminBitacora() {
  const [bitacora, setBitacora] = useState<RegistroBitacora[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarBitacora();
  }, []);

  const [recargando, setRecargando] = useState(false);

  const cargarBitacora = async () => {
    try {
      if (bitacora.length === 0) {
        setCargando(true);
      }
      setRecargando(true);
      setError('');

      const { data } = await api.get('/admin/bitacora');

      setBitacora(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Error cargando bitácora:', err);

      setError(
        err.response?.data?.error ||
          'No fue posible cargar la bitácora.'
      );
    } finally {
      setCargando(false);
      setRecargando(false);
    }
  };

  const registrosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) {
      return bitacora;
    }

    return bitacora.filter((registro) => {
      return (
        registro.admin?.toLowerCase().includes(texto) ||
        registro.accion?.toLowerCase().includes(texto) ||
        registro.detalle?.toLowerCase().includes(texto) ||
        String(registro.id).includes(texto)
      );
    });
  }, [bitacora, busqueda]);

  const administradores = useMemo(() => {
    const nombres = bitacora
      .map((registro) => registro.admin)
      .filter(Boolean);

    return new Set(nombres).size;
  }, [bitacora]);

  const registrosHoy = useMemo(() => {
    const hoy = new Date();

    return bitacora.filter((registro) => {
      if (!registro.created_at) {
        return false;
      }

      const fecha = new Date(registro.created_at);

      if (Number.isNaN(fecha.getTime())) {
        return false;
      }

      return (
        fecha.getFullYear() === hoy.getFullYear() &&
        fecha.getMonth() === hoy.getMonth() &&
        fecha.getDate() === hoy.getDate()
      );
    }).length;
  }, [bitacora]);

  const formatearFecha = (fecha: string) => {
    if (!fecha) {
      return {
        fecha: 'Sin fecha',
        hora: '',
      };
    }

    const parsed = new Date(fecha);

    if (Number.isNaN(parsed.getTime())) {
      return {
        fecha: 'Sin fecha',
        hora: '',
      };
    }

    return {
      fecha: parsed.toLocaleDateString('es-GT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),

      hora: parsed.toLocaleTimeString('es-GT', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  };

  const obtenerIniciales = (nombre?: string) => {
    if (!nombre) {
      return 'A';
    }

    return nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte.charAt(0))
      .join('')
      .toUpperCase();
  };

  const obtenerEstiloAccion = (accion?: string) => {
    const texto = accion?.toLowerCase() || '';

    if (
      texto.includes('crear') ||
      texto.includes('activar')
    ) {
      return {
        badge:
          'border-emerald-200 bg-emerald-50 text-emerald-700',
        dot: 'bg-emerald-500',
      };
    }

    if (
      texto.includes('desactivar') ||
      texto.includes('cancelar') ||
      texto.includes('eliminar')
    ) {
      return {
        badge:
          'border-red-200 bg-red-50 text-red-600',
        dot: 'bg-red-400',
      };
    }

    if (
      texto.includes('actualizar') ||
      texto.includes('cambiar')
    ) {
      return {
        badge:
          'border-blue-200 bg-blue-50 text-blue-700',
        dot: 'bg-blue-500',
      };
    }

    return {
      badge:
        'border-coffee-200 bg-coffee-50 text-coffee-700',
      dot: 'bg-coffee-500',
    };
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Seguridad y control
          </p>

          <h1 className="admin-page-title">
            Bitácora del Sistema
          </h1>
        </div>

        <button
          type="button"
          onClick={cargarBitacora}
          disabled={recargando || cargando}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={recargando || cargando ? 'animate-spin' : ''}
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
              No fue posible cargar la bitácora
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
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="group relative overflow-hidden rounded-3xl bg-coffee-950 text-white shadow-xl ring-2 ring-coffee-800 p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white transition-transform group-hover:scale-105">
              <ClipboardList size={18} />
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-coffee-300">
              Historial
            </span>
          </div>

          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
            {bitacora.length}
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm hover:border-coffee-200 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-coffee-50 text-coffee-800 border border-coffee-100/60 transition-transform group-hover:scale-105">
              <Activity size={18} />
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Acciones Hoy
            </span>
          </div>

          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-gray-900">
            {registrosHoy}
          </p>
        </div>

        <div className="group relative overflow-hidden rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm hover:border-coffee-200 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-coffee-50 text-coffee-800 border border-coffee-100/60 transition-transform group-hover:scale-105">
              <ShieldCheck size={18} />
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Admins Activos
            </span>
          </div>

          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-gray-900">
            {administradores}
          </p>
        </div>
      </section>

      {/* Historial */}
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
              onChange={(e) => {
                setBusqueda(e.target.value);
                setError('');
              }}
              placeholder="Buscar administrador, acción o detalle..."
              className="admin-search pl-10"
            />
          </div>

          {!cargando && (
            <p className="text-xs text-gray-400">
              {registrosFiltrados.length}{' '}
              {registrosFiltrados.length === 1
                ? 'registro'
                : 'registros'}
            </p>
          )}
        </div>

        <div className="admin-scrollbar overflow-x-auto">
          {cargando ? (
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">Fecha</th>
                  <th className="px-6 py-4 font-semibold">Administrador</th>
                  <th className="px-6 py-4 font-semibold">Acción</th>
                  <th className="px-6 py-4 font-semibold">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 w-32 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-36 rounded bg-gray-200/70" /></td>
                    <td className="px-6 py-4"><div className="h-6 w-24 rounded-full bg-gray-200/70" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-48 rounded bg-gray-200/70" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : registrosFiltrados.length > 0 ? (
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">
                    Fecha
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Administrador
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Acción
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Detalle
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {registrosFiltrados.map((registro) => {
                  const fecha = formatearFecha(
                    registro.created_at
                  );

                  const estilo = obtenerEstiloAccion(
                    registro.accion
                  );

                  return (
                    <tr
                      key={registro.id}
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      {/* Fecha */}
                      <td className="px-6 py-5">
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            {fecha.fecha}
                          </p>

                          {fecha.hora && (
                            <p className="mt-1 text-xs text-gray-400">
                              {fecha.hora}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Administrador */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 font-display text-xs font-bold text-gray-600">
                            {obtenerIniciales(
                              registro.admin
                            )}
                          </div>

                          <div>
                            <p className="font-medium text-gray-800">
                              {registro.admin ||
                                'Administrador'}
                            </p>

                            <p className="mt-0.5 text-xs text-gray-400">
                              Administrador
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Acción */}
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${estilo.badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${estilo.dot}`}
                          />

                          {registro.accion}
                        </span>
                      </td>

                      {/* Detalle */}
                      <td className="px-6 py-5">
                        <div className="flex max-w-xl items-start gap-2">
                          <UserCog
                            size={15}
                            className="mt-0.5 flex-shrink-0 text-gray-300"
                          />

                          <p className="text-sm leading-relaxed text-gray-500">
                            {registro.detalle ||
                              'Sin detalle adicional'}
                          </p>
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
                <ClipboardList size={23} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                {bitacora.length === 0
                  ? 'La bitácora está vacía'
                  : 'No encontramos registros'}
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-400">
                {bitacora.length === 0
                  ? 'Todavía no existen acciones administrativas registradas.'
                  : 'No existen registros que coincidan con la búsqueda realizada.'}
              </p>

              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  className="mt-4 text-sm font-semibold text-coffee-700 hover:text-coffee-800"
                >
                  Limpiar búsqueda
                </button>
              )}
            </div>
          )}
        </div>

        {!cargando && registrosFiltrados.length > 0 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-6 py-3.5">
            <p className="text-xs text-gray-400">
              Mostrando {registrosFiltrados.length} de{' '}
              {bitacora.length} registros
            </p>

            <p className="hidden text-xs text-gray-400 sm:block">
              Registro de actividad administrativa
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Gift,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';

interface Promocion {
  id: number;
  nombre: string;
  descripcion: string;
  descuento_porcentaje: number;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
}

interface Recompensa {
  id: number;
  nombre: string;
  descripcion: string;
  puntos_requeridos: number;
  activo: boolean;
}

type TabActual = 'promociones' | 'recompensas';
type FiltroEstado = 'Todos' | 'Activos' | 'Inactivos';

export default function PromocionesRecompensas() {
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [recompensas, setRecompensas] = useState<Recompensa[]>([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [tabActual, setTabActual] =
    useState<TabActual>('promociones');

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>('Todos');

  const [modalPromocion, setModalPromocion] = useState(false);
  const [promoActual, setPromoActual] =
    useState<Partial<Promocion> | null>(null);

  const [modalRecompensa, setModalRecompensa] =
    useState(false);
  const [recompensaActual, setRecompensaActual] =
    useState<Partial<Recompensa> | null>(null);

  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] =
    useState<number | null>(null);

  useEffect(() => {
    cargarDatos();
  }, [tabActual]);

  useEffect(() => {
    setBusqueda('');
    setFiltroEstado('Todos');
    setError('');
  }, [tabActual]);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      if (tabActual === 'promociones') {
        const { data } = await api.get('/admin/promociones');

        setPromociones(Array.isArray(data) ? data : []);
      } else {
        const { data } = await api.get('/admin/recompensas');

        setRecompensas(Array.isArray(data) ? data : []);
      }
    } catch (err: any) {
      console.error('Error cargando información:', err);

      setError(
        err.response?.data?.error ||
          'No fue posible cargar la información.'
      );
    } finally {
      setCargando(false);
    }
  };

  const abrirNuevaPromocion = () => {
    setError('');

    setPromoActual({
      nombre: '',
      descripcion: '',
      descuento_porcentaje: 1,
      fecha_inicio: '',
      fecha_fin: '',
      activo: true,
    });

    setModalPromocion(true);
  };

  const abrirEditarPromocion = (promocion: Promocion) => {
    setError('');

    setPromoActual({
      ...promocion,
      fecha_inicio: promocion.fecha_inicio?.split('T')[0] || '',
      fecha_fin: promocion.fecha_fin?.split('T')[0] || '',
    });

    setModalPromocion(true);
  };

  const abrirNuevaRecompensa = () => {
    setError('');

    setRecompensaActual({
      nombre: '',
      descripcion: '',
      puntos_requeridos: 1,
      activo: true,
    });

    setModalRecompensa(true);
  };

  const abrirEditarRecompensa = (recompensa: Recompensa) => {
    setError('');
    setRecompensaActual({ ...recompensa });
    setModalRecompensa(true);
  };

  const guardarPromocion = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!promoActual) return;

    if (
      !promoActual.nombre?.trim() ||
      !promoActual.descripcion?.trim() ||
      !promoActual.fecha_inicio ||
      !promoActual.fecha_fin
    ) {
      setError(
        'Completa todos los campos obligatorios de la promoción.'
      );
      return;
    }

    if (
      Number(promoActual.descuento_porcentaje) < 1 ||
      Number(promoActual.descuento_porcentaje) > 100
    ) {
      setError(
        'El porcentaje de descuento debe estar entre 1 y 100.'
      );
      return;
    }

    if (
      new Date(promoActual.fecha_fin) <
      new Date(promoActual.fecha_inicio)
    ) {
      setError(
        'La fecha final no puede ser anterior a la fecha de inicio.'
      );
      return;
    }

    try {
      setGuardando(true);
      setError('');

      const payload = {
        ...promoActual,
        nombre: promoActual.nombre.trim(),
        descripcion: promoActual.descripcion.trim(),
      };

      if (promoActual.id) {
        await api.put(
          `/admin/promociones/${promoActual.id}`,
          payload
        );
      } else {
        await api.post('/admin/promociones', payload);
      }

      setModalPromocion(false);
      setPromoActual(null);

      await cargarDatos();
    } catch (err: any) {
      console.error('Error guardando promoción:', err);

      setError(
        err.response?.data?.error ||
          'Error al guardar la promoción.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const guardarRecompensa = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!recompensaActual) return;

    if (
      !recompensaActual.nombre?.trim() ||
      !recompensaActual.descripcion?.trim()
    ) {
      setError(
        'Completa todos los campos obligatorios de la recompensa.'
      );
      return;
    }

    if (Number(recompensaActual.puntos_requeridos) < 1) {
      setError(
        'Los puntos requeridos deben ser mayores que cero.'
      );
      return;
    }

    try {
      setGuardando(true);
      setError('');

      const payload = {
        ...recompensaActual,
        nombre: recompensaActual.nombre.trim(),
        descripcion: recompensaActual.descripcion.trim(),
      };

      if (recompensaActual.id) {
        await api.put(
          `/admin/recompensas/${recompensaActual.id}`,
          payload
        );
      } else {
        await api.post('/admin/recompensas', payload);
      }

      setModalRecompensa(false);
      setRecompensaActual(null);

      await cargarDatos();
    } catch (err: any) {
      console.error('Error guardando recompensa:', err);

      setError(
        err.response?.data?.error ||
          'Error al guardar la recompensa.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const eliminarRecompensa = async (
    recompensa: Recompensa
  ) => {
    const confirmar = window.confirm(
      `¿Eliminar permanentemente la recompensa "${recompensa.nombre}"?`
    );

    if (!confirmar) return;

    try {
      setEliminando(recompensa.id);
      setError('');

      await api.delete(
        `/admin/recompensas/${recompensa.id}`
      );

      setRecompensas((actuales) =>
        actuales.filter(
          (item) => item.id !== recompensa.id
        )
      );
    } catch (err: any) {
      console.error('Error eliminando recompensa:', err);

      setError(
        err.response?.data?.error ||
          'Error al eliminar la recompensa.'
      );
    } finally {
      setEliminando(null);
    }
  };

  const promocionesFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return promociones.filter((promocion) => {
      const coincideBusqueda =
        texto.length === 0 ||
        promocion.nombre?.toLowerCase().includes(texto) ||
        promocion.descripcion?.toLowerCase().includes(texto);

      const coincideEstado =
        filtroEstado === 'Todos' ||
        (filtroEstado === 'Activos' && promocion.activo) ||
        (filtroEstado === 'Inactivos' &&
          !promocion.activo);

      return coincideBusqueda && coincideEstado;
    });
  }, [promociones, busqueda, filtroEstado]);

  const recompensasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return recompensas.filter((recompensa) => {
      const coincideBusqueda =
        texto.length === 0 ||
        recompensa.nombre?.toLowerCase().includes(texto) ||
        recompensa.descripcion?.toLowerCase().includes(texto);

      const coincideEstado =
        filtroEstado === 'Todos' ||
        (filtroEstado === 'Activos' && recompensa.activo) ||
        (filtroEstado === 'Inactivos' &&
          !recompensa.activo);

      return coincideBusqueda && coincideEstado;
    });
  }, [recompensas, busqueda, filtroEstado]);

  const resumenPromociones = useMemo(
    () => ({
      total: promociones.length,
      activas: promociones.filter(
        (promocion) => promocion.activo
      ).length,
      inactivas: promociones.filter(
        (promocion) => !promocion.activo
      ).length,
    }),
    [promociones]
  );

  const resumenRecompensas = useMemo(
    () => ({
      total: recompensas.length,
      activas: recompensas.filter(
        (recompensa) => recompensa.activo
      ).length,
      inactivas: recompensas.filter(
        (recompensa) => !recompensa.activo
      ).length,
    }),
    [recompensas]
  );

  const formatearFecha = (fecha: string) => {
    if (!fecha) return 'Sin fecha';

    const [year, month, day] =
      fecha.split('T')[0].split('-');

    if (!year || !month || !day) {
      return fecha;
    }

    return `${day}/${month}/${year}`;
  };

  const resumenActual =
    tabActual === 'promociones'
      ? resumenPromociones
      : resumenRecompensas;

  const cantidadMostrada =
    tabActual === 'promociones'
      ? promocionesFiltradas.length
      : recompensasFiltradas.length;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Fidelización
          </p>

          <h1 className="admin-page-title">
            Promociones y Recompensas
          </h1>

          <p className="admin-page-description">
            Administra descuentos temporales y beneficios por
            puntos para tus clientes.
          </p>
        </div>

        <button
          type="button"
          onClick={
            tabActual === 'promociones'
              ? abrirNuevaPromocion
              : abrirNuevaRecompensa
          }
          className="btn-primary w-fit"
        >
          <Plus size={18} />

          {tabActual === 'promociones'
            ? 'Nueva promoción'
            : 'Nueva recompensa'}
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

      {/* Selector principal */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setTabActual('promociones')}
          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition-all ${
            tabActual === 'promociones'
              ? 'border-coffee-300 bg-coffee-50 shadow-sm'
              : 'border-gray-200 bg-white hover:border-coffee-200'
          }`}
        >
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              tabActual === 'promociones'
                ? 'bg-coffee-600 text-white'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            <Gift size={20} />
          </div>

          <div>
            <p className="font-semibold text-gray-900">
              Promociones
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Descuentos y vigencias
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTabActual('recompensas')}
          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition-all ${
            tabActual === 'recompensas'
              ? 'border-coffee-300 bg-coffee-50 shadow-sm'
              : 'border-gray-200 bg-white hover:border-coffee-200'
          }`}
        >
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              tabActual === 'recompensas'
                ? 'bg-coffee-600 text-white'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            <Award size={20} />
          </div>

          <div>
            <p className="font-semibold text-gray-900">
              Recompensas
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Beneficios mediante puntos
            </p>
          </div>
        </button>
      </section>

      {/* Resumen */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
              <Sparkles size={18} />
            </div>

            <span className="text-xs font-medium text-gray-400">
              Total
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumenActual.total}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {tabActual === 'promociones'
              ? 'Promociones registradas'
              : 'Recompensas registradas'}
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
            {resumenActual.activas}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Activas
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFiltroEstado('Inactivos')}
          className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
            filtroEstado === 'Inactivos'
              ? 'border-red-300 bg-red-50'
              : 'border-gray-200 bg-white hover:border-red-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500">
              <XCircle size={18} />
            </div>

            <span className="h-2 w-2 rounded-full bg-red-400" />
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumenActual.inactivas}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Inactivas
          </p>
        </button>
      </section>

      {/* Tabla */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={
                tabActual === 'promociones'
                  ? 'Buscar promoción...'
                  : 'Buscar recompensa...'
              }
              className="admin-search pl-10"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={filtroEstado}
              onChange={(e) =>
                setFiltroEstado(
                  e.target.value as FiltroEstado
                )
              }
              className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-600 outline-none transition-all focus:border-coffee-300 focus:bg-white focus:ring-2 focus:ring-coffee-500/10"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Activos">Activos</option>
              <option value="Inactivos">Inactivos</option>
            </select>

            <button
              type="button"
              onClick={cargarDatos}
              disabled={cargando}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-800 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={cargando ? 'animate-spin' : ''}
              />

              <span className="hidden sm:inline">
                Actualizar
              </span>
            </button>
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
          ) : tabActual === 'promociones' ? (
            promocionesFiltradas.length > 0 ? (
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-gray-50/80">
                  <tr className="text-xs uppercase tracking-wider text-gray-400">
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

                    <th className="px-6 py-4 text-right font-semibold">
                      Acción
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {promocionesFiltradas.map((promocion) => (
                    <tr
                      key={promocion.id}
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coffee-50 text-coffee-700">
                            <Gift size={17} />
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900">
                              {promocion.nombre}
                            </p>

                            <p className="mt-0.5 max-w-xs truncate text-xs text-gray-400">
                              {promocion.descripcion}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="inline-flex rounded-lg bg-coffee-50 px-3 py-1.5 text-sm font-bold text-coffee-700">
                          {promocion.descuento_porcentaje}%
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <CalendarDays
                            size={15}
                            className="text-gray-400"
                          />

                          <span>
                            {formatearFecha(
                              promocion.fecha_inicio
                            )}{' '}
                            —{' '}
                            {formatearFecha(
                              promocion.fecha_fin
                            )}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        {promocion.activo ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Activa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                            Inactiva
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              abrirEditarPromocion(promocion)
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-500 transition-colors hover:border-coffee-200 hover:bg-coffee-50 hover:text-coffee-700"
                          >
                            <Edit3 size={15} />
                            Editar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState
                icon={<Gift size={23} />}
                title="No encontramos promociones"
                description="No existen promociones que coincidan con los filtros seleccionados."
                onClear={() => {
                  setBusqueda('');
                  setFiltroEstado('Todos');
                }}
              />
            )
          ) : recompensasFiltradas.length > 0 ? (
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">
                    Recompensa
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Puntos requeridos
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
                {recompensasFiltradas.map((recompensa) => (
                  <tr
                    key={recompensa.id}
                    className="transition-colors hover:bg-gray-50/70"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                          <Award size={17} />
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900">
                            {recompensa.nombre}
                          </p>

                          <p className="mt-0.5 max-w-md truncate text-xs text-gray-400">
                            {recompensa.descripcion}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700">
                        <Award size={14} />
                        {recompensa.puntos_requeridos} pts
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      {recompensa.activo ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                          Inactiva
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            abrirEditarRecompensa(
                              recompensa
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-colors hover:border-coffee-200 hover:bg-coffee-50 hover:text-coffee-700"
                          title="Editar recompensa"
                        >
                          <Edit3 size={16} />
                        </button>

                        <button
                          type="button"
                          disabled={
                            eliminando === recompensa.id
                          }
                          onClick={() =>
                            eliminarRecompensa(recompensa)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-white text-red-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Eliminar recompensa"
                        >
                          {eliminando === recompensa.id ? (
                            <RefreshCw
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState
              icon={<Award size={23} />}
              title="No encontramos recompensas"
              description="No existen recompensas que coincidan con los filtros seleccionados."
              onClear={() => {
                setBusqueda('');
                setFiltroEstado('Todos');
              }}
            />
          )}
        </div>

        {!cargando && cantidadMostrada > 0 && (
          <div className="border-t border-gray-100 px-6 py-3.5">
            <p className="text-xs text-gray-400">
              Mostrando {cantidadMostrada}{' '}
              {tabActual === 'promociones'
                ? 'promociones'
                : 'recompensas'}
            </p>
          </div>
        )}
      </section>

      {/* Modal promoción */}
      {modalPromocion && promoActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="admin-scrollbar max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                  Descuentos
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {promoActual.id
                    ? 'Editar promoción'
                    : 'Nueva promoción'}
                </h2>
              </div>

              <button
                type="button"
                disabled={guardando}
                onClick={() => {
                  setModalPromocion(false);
                  setPromoActual(null);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={guardarPromocion}
              className="space-y-5 p-6"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nombre
                </label>

                <input
                  type="text"
                  required
                  value={promoActual.nombre || ''}
                  onChange={(e) =>
                    setPromoActual({
                      ...promoActual,
                      nombre: e.target.value,
                    })
                  }
                  placeholder="Ej. Descuento de temporada"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Descripción
                </label>

                <textarea
                  rows={3}
                  required
                  value={promoActual.descripcion || ''}
                  onChange={(e) =>
                    setPromoActual({
                      ...promoActual,
                      descripcion: e.target.value,
                    })
                  }
                  placeholder="Describe el beneficio de la promoción..."
                  className="input-field resize-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Descuento
                  </label>

                  <div className="relative">
                    <input
                      type="number"
                      required
                      min="1"
                      max="100"
                      value={
                        promoActual.descuento_porcentaje ?? 1
                      }
                      onChange={(e) =>
                        setPromoActual({
                          ...promoActual,
                          descuento_porcentaje:
                            Number(e.target.value),
                        })
                      }
                      className="input-field pr-9"
                    />

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                      %
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Fecha de inicio
                  </label>

                  <input
                    type="date"
                    required
                    value={promoActual.fecha_inicio || ''}
                    onChange={(e) =>
                      setPromoActual({
                        ...promoActual,
                        fecha_inicio: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Fecha final
                  </label>

                  <input
                    type="date"
                    required
                    min={promoActual.fecha_inicio || undefined}
                    value={promoActual.fecha_fin || ''}
                    onChange={(e) =>
                      setPromoActual({
                        ...promoActual,
                        fecha_fin: e.target.value,
                      })
                    }
                    className="input-field"
                  />
                </div>
              </div>

              {promoActual.id && (
                <StatusSwitch
                  title="Promoción activa"
                  description="Controla si esta promoción se encuentra habilitada."
                  checked={promoActual.activo ?? true}
                  onChange={(checked) =>
                    setPromoActual({
                      ...promoActual,
                      activo: checked,
                    })
                  }
                />
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => {
                    setModalPromocion(false);
                    setPromoActual(null);
                  }}
                  className="btn-outline"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="btn-primary min-w-[160px]"
                >
                  {guardando ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="animate-spin"
                      />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      {promoActual.id
                        ? 'Guardar cambios'
                        : 'Crear promoción'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal recompensa */}
      {modalRecompensa && recompensaActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                  Programa de puntos
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {recompensaActual.id
                    ? 'Editar recompensa'
                    : 'Nueva recompensa'}
                </h2>
              </div>

              <button
                type="button"
                disabled={guardando}
                onClick={() => {
                  setModalRecompensa(false);
                  setRecompensaActual(null);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={guardarRecompensa}
              className="space-y-5 p-6"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nombre
                </label>

                <input
                  type="text"
                  required
                  value={recompensaActual.nombre || ''}
                  onChange={(e) =>
                    setRecompensaActual({
                      ...recompensaActual,
                      nombre: e.target.value,
                    })
                  }
                  placeholder="Ej. Café gratis"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Descripción
                </label>

                <textarea
                  rows={3}
                  required
                  value={
                    recompensaActual.descripcion || ''
                  }
                  onChange={(e) =>
                    setRecompensaActual({
                      ...recompensaActual,
                      descripcion: e.target.value,
                    })
                  }
                  placeholder="Describe el beneficio..."
                  className="input-field resize-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Puntos requeridos
                </label>

                <div className="relative">
                  <input
                    type="number"
                    required
                    min="1"
                    value={
                      recompensaActual.puntos_requeridos ?? 1
                    }
                    onChange={(e) =>
                      setRecompensaActual({
                        ...recompensaActual,
                        puntos_requeridos:
                          Number(e.target.value),
                      })
                    }
                    className="input-field pr-14"
                  />

                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                    PTS
                  </span>
                </div>
              </div>

              {recompensaActual.id && (
                <StatusSwitch
                  title="Recompensa activa"
                  description="Controla si los clientes pueden utilizar esta recompensa."
                  checked={
                    recompensaActual.activo ?? true
                  }
                  onChange={(checked) =>
                    setRecompensaActual({
                      ...recompensaActual,
                      activo: checked,
                    })
                  }
                />
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => {
                    setModalRecompensa(false);
                    setRecompensaActual(null);
                  }}
                  className="btn-outline"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="btn-primary min-w-[165px]"
                >
                  {guardando ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="animate-spin"
                      />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      {recompensaActual.id
                        ? 'Guardar cambios'
                        : 'Crear recompensa'}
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

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClear: () => void;
}

function EmptyState({
  icon,
  title,
  description,
  onClear,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        {icon}
      </div>

      <h3 className="mt-4 font-semibold text-gray-800">
        {title}
      </h3>

      <p className="mt-1 max-w-sm text-sm text-gray-400">
        {description}
      </p>

      <button
        type="button"
        onClick={onClear}
        className="mt-4 text-sm font-semibold text-coffee-700 hover:text-coffee-800"
      >
        Limpiar filtros
      </button>
    </div>
  );
}

interface StatusSwitchProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function StatusSwitch({
  title,
  description,
  checked,
  onChange,
}: StatusSwitchProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
      <label className="flex cursor-pointer items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-800">
            {title}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-gray-400">
            {description}
          </p>
        </div>

        <div className="relative mt-0.5">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
          />

          <div className="h-6 w-11 rounded-full bg-gray-300 transition-colors peer-checked:bg-coffee-600" />

          <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
        </div>
      </label>
    </div>
  );
}
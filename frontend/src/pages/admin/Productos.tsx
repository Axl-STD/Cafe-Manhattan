import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Image as ImageIcon,
  Package,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Upload,
  X,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  categoria_id: number;
  categoria: string;
  disponible: boolean;
}

interface Categoria {
  id: number;
  nombre: string;
}

type FiltroDisponibilidad =
  | 'Todos'
  | 'Activos'
  | 'Inactivos';

export default function Productos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [busqueda, setBusqueda] = useState('');
  const [
    filtroDisponibilidad,
    setFiltroDisponibilidad,
  ] = useState<FiltroDisponibilidad>('Todos');

  const [filtroCategoria, setFiltroCategoria] =
    useState('Todas');

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [productoActual, setProductoActual] =
    useState<Partial<Producto> | null>(null);

  const [archivoImagen, setArchivoImagen] =
    useState<File | null>(null);

  const [guardando, setGuardando] = useState(false);

  const [
    productoDesactivando,
    setProductoDesactivando,
  ] = useState<number | null>(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const [resProductos, resCategorias] =
        await Promise.all([
          api.get('/admin/productos'),
          api.get('/admin/categorias'),
        ]);

      setProductos(
        Array.isArray(resProductos.data)
          ? resProductos.data
          : []
      );

      setCategorias(
        Array.isArray(resCategorias.data)
          ? resCategorias.data
          : []
      );
    } catch (err: any) {
      console.error(
        'Error cargando productos:',
        err
      );

      setError(
        err.response?.data?.error ||
          'No fue posible cargar los productos.'
      );
    } finally {
      setCargando(false);
    }
  };

  const abrirModal = (producto?: Producto) => {
    setError('');

    if (producto) {
      setProductoActual({ ...producto });
    } else {
      setProductoActual({
        nombre: '',
        descripcion: '',
        precio: 0,
        categoria_id:
          categorias.length > 0
            ? categorias[0].id
            : undefined,
        disponible: true,
        imagen_url: '',
      });
    }

    setArchivoImagen(null);
    setIsModalOpen(true);
  };

  const cerrarModal = () => {
    if (guardando) return;

    setIsModalOpen(false);
    setProductoActual(null);
    setArchivoImagen(null);
  };

  /*
   * IMPORTANTE:
   * La imagen NO se sube directamente a Cloudinary
   * desde el frontend.
   *
   * Se envía al backend:
   *
   * POST /admin/upload
   *
   * El backend se encarga de subirla a Cloudinary
   * y devuelve:
   *
   * {
   *   url,
   *   public_id
   * }
   */
  const subirImagen = async (
    file: File
  ): Promise<string> => {
    const formData = new FormData();

    // Debe llamarse "imagen" porque el backend usa:
    // upload.single('imagen')
    formData.append('imagen', file);

    const { data } = await api.post(
      '/admin/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (!data?.url) {
      throw new Error(
        'El servidor no devolvió la URL de la imagen.'
      );
    }

    return data.url;
  };

  const guardarProducto = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!productoActual) return;

    if (!productoActual.nombre?.trim()) {
      setError(
        'Debes ingresar el nombre del producto.'
      );
      return;
    }

    if (!productoActual.descripcion?.trim()) {
      setError(
        'Debes ingresar una descripción.'
      );
      return;
    }

    if (!productoActual.categoria_id) {
      setError(
        'Debes seleccionar una categoría.'
      );
      return;
    }

    if (
      productoActual.precio === undefined ||
      Number(productoActual.precio) < 0
    ) {
      setError(
        'Debes ingresar un precio válido.'
      );
      return;
    }

    try {
      setGuardando(true);
      setError('');

      let imagen_url =
        productoActual.imagen_url || '';

      /*
       * Si seleccionamos una nueva imagen:
       * 1. La mandamos al backend.
       * 2. Backend la sube a Cloudinary.
       * 3. Recibimos la URL.
       */
      if (archivoImagen) {
        imagen_url = await subirImagen(
          archivoImagen
        );
      }

      const payload = {
        ...productoActual,
        nombre: productoActual.nombre.trim(),
        descripcion:
          productoActual.descripcion.trim(),
        precio: Number(productoActual.precio),
        categoria_id: Number(
          productoActual.categoria_id
        ),
        imagen_url,
      };

      if (productoActual.id) {
        await api.put(
          `/admin/productos/${productoActual.id}`,
          payload
        );
      } else {
        await api.post(
          '/admin/productos',
          payload
        );
      }

      /*
       * Cerramos directamente el modal.
       * No usamos cerrarModal() aquí porque
       * guardando todavía es true.
       */
      setIsModalOpen(false);
      setProductoActual(null);
      setArchivoImagen(null);

      await cargarDatos();
    } catch (err: any) {
      console.error(
        'Error guardando producto:',
        err
      );

      setError(
        err.response?.data?.error ||
          err.message ||
          'Error al guardar el producto.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const desactivarProducto = async (
    producto: Producto
  ) => {
    const confirmar = window.confirm(
      `¿Seguro que deseas desactivar "${producto.nombre}"?`
    );

    if (!confirmar) return;

    try {
      setProductoDesactivando(producto.id);
      setError('');

      await api.delete(
        `/admin/productos/${producto.id}`
      );

      setProductos((actuales) =>
        actuales.map((item) =>
          item.id === producto.id
            ? {
                ...item,
                disponible: false,
              }
            : item
        )
      );
    } catch (err: any) {
      console.error(
        'Error desactivando producto:',
        err
      );

      setError(
        err.response?.data?.error ||
          'No fue posible desactivar el producto.'
      );
    } finally {
      setProductoDesactivando(null);
    }
  };

  const productosFiltrados = useMemo(() => {
    const texto =
      busqueda.trim().toLowerCase();

    return productos.filter((producto) => {
      const coincideBusqueda =
        texto.length === 0 ||
        producto.nombre
          ?.toLowerCase()
          .includes(texto) ||
        producto.descripcion
          ?.toLowerCase()
          .includes(texto) ||
        producto.categoria
          ?.toLowerCase()
          .includes(texto);

      const coincideDisponibilidad =
        filtroDisponibilidad === 'Todos' ||
        (filtroDisponibilidad ===
          'Activos' &&
          producto.disponible) ||
        (filtroDisponibilidad ===
          'Inactivos' &&
          !producto.disponible);

      const coincideCategoria =
        filtroCategoria === 'Todas' ||
        String(producto.categoria_id) ===
          filtroCategoria;

      return (
        coincideBusqueda &&
        coincideDisponibilidad &&
        coincideCategoria
      );
    });
  }, [
    productos,
    busqueda,
    filtroDisponibilidad,
    filtroCategoria,
  ]);

  const resumen = useMemo(
    () => ({
      total: productos.length,

      activos: productos.filter(
        (producto) => producto.disponible
      ).length,

      inactivos: productos.filter(
        (producto) => !producto.disponible
      ).length,

      categorias: categorias.length,
    }),
    [productos, categorias]
  );

  const previewImagen = archivoImagen
    ? URL.createObjectURL(archivoImagen)
    : productoActual?.imagen_url || '';

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Menú
          </p>

          <h1 className="admin-page-title">
            Gestión de Productos
          </h1>

          <p className="admin-page-description">
            Administra los productos, precios,
            categorías y disponibilidad del menú.
          </p>
        </div>

        <button
          type="button"
          onClick={() => abrirModal()}
          className="btn-primary w-fit"
        >
          <Plus size={18} />
          Nuevo producto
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
            className="text-red-400 transition-colors hover:text-red-700"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Resumen */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Total */}
        <button
          type="button"
          onClick={() =>
            setFiltroDisponibilidad('Todos')
          }
          className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
            filtroDisponibilidad === 'Todos'
              ? 'border-coffee-300 bg-coffee-50'
              : 'border-gray-200 bg-white hover:border-coffee-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
              <Package size={18} />
            </div>

            <span className="text-xs font-medium text-gray-400">
              Total
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.total}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Productos registrados
          </p>
        </button>

        {/* Activos */}
        <button
          type="button"
          onClick={() =>
            setFiltroDisponibilidad('Activos')
          }
          className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
            filtroDisponibilidad === 'Activos'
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
            Productos activos
          </p>
        </button>

        {/* Inactivos */}
        <button
          type="button"
          onClick={() =>
            setFiltroDisponibilidad('Inactivos')
          }
          className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${
            filtroDisponibilidad === 'Inactivos'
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
            {resumen.inactivos}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Productos inactivos
          </p>
        </button>

        {/* Categorías */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coffee-50 text-coffee-700">
              <SlidersHorizontal size={18} />
            </div>

            <span className="text-xs font-medium text-gray-400">
              Menú
            </span>
          </div>

          <p className="mt-4 font-display text-2xl font-bold text-gray-950">
            {resumen.categorias}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Categorías registradas
          </p>
        </div>
      </section>

      {/* Contenedor principal */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Herramientas */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Buscar */}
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
              placeholder="Buscar producto..."
              className="admin-search pl-10"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {/* Categorías */}
            <select
              value={filtroCategoria}
              onChange={(e) =>
                setFiltroCategoria(e.target.value)
              }
              className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-600 outline-none transition-all focus:border-coffee-300 focus:bg-white focus:ring-2 focus:ring-coffee-500/10"
            >
              <option value="Todas">
                Todas las categorías
              </option>

              {categorias.map((categoria) => (
                <option
                  key={categoria.id}
                  value={String(categoria.id)}
                >
                  {categoria.nombre}
                </option>
              ))}
            </select>

            {/* Disponibilidad */}
            <select
              value={filtroDisponibilidad}
              onChange={(e) =>
                setFiltroDisponibilidad(
                  e.target
                    .value as FiltroDisponibilidad
                )
              }
              className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-600 outline-none transition-all focus:border-coffee-300 focus:bg-white focus:ring-2 focus:ring-coffee-500/10"
            >
              <option value="Todos">
                Todos los estados
              </option>

              <option value="Activos">
                Activos
              </option>

              <option value="Inactivos">
                Inactivos
              </option>
            </select>

            {/* Actualizar */}
            <button
              type="button"
              onClick={cargarDatos}
              disabled={cargando}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-800 disabled:opacity-50"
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
        </div>

        {/* Tabla */}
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
          ) : productosFiltrados.length > 0 ? (
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50/80">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4 font-semibold">
                    Producto
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Categoría
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Precio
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
                {productosFiltrados.map(
                  (producto) => (
                    <tr
                      key={producto.id}
                      className="transition-colors hover:bg-gray-50/70"
                    >
                      {/* Producto */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          {producto.imagen_url ? (
                            <img
                              src={
                                producto.imagen_url
                              }
                              alt={producto.nombre}
                              className="h-12 w-12 flex-shrink-0 rounded-xl border border-gray-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                              <ImageIcon
                                size={20}
                              />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-gray-900">
                              {producto.nombre}
                            </p>

                            <p className="mt-1 max-w-sm truncate text-xs text-gray-400">
                              {producto.descripcion ||
                                'Sin descripción'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Categoría */}
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                          {producto.categoria ||
                            'Sin categoría'}
                        </span>
                      </td>

                      {/* Precio */}
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">
                          Q
                          {Number(
                            producto.precio
                          ).toFixed(2)}
                        </p>
                      </td>

                      {/* Estado */}
                      <td className="px-6 py-4">
                        {producto.disponible ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                            Inactivo
                          </span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              abrirModal(producto)
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-colors hover:border-coffee-200 hover:bg-coffee-50 hover:text-coffee-700"
                            title="Editar producto"
                          >
                            <Edit3 size={16} />
                          </button>

                          {producto.disponible && (
                            <button
                              type="button"
                              disabled={
                                productoDesactivando ===
                                producto.id
                              }
                              onClick={() =>
                                desactivarProducto(
                                  producto
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-white text-red-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                              title="Desactivar producto"
                            >
                              {productoDesactivando ===
                              producto.id ? (
                                <RefreshCw
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <XCircle
                                  size={16}
                                />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <Package size={23} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No encontramos productos
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-400">
                No existen productos que
                coincidan con los filtros
                seleccionados.
              </p>

              {(busqueda ||
                filtroDisponibilidad !==
                  'Todos' ||
                filtroCategoria !==
                  'Todas') && (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('');
                    setFiltroDisponibilidad(
                      'Todos'
                    );
                    setFiltroCategoria(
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
          productosFiltrados.length > 0 && (
            <div className="border-t border-gray-100 px-6 py-3.5">
              <p className="text-xs text-gray-400">
                Mostrando{' '}
                {productosFiltrados.length} de{' '}
                {productos.length} productos
              </p>
            </div>
          )}
      </section>

      {/* Modal */}
      {isModalOpen && productoActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="admin-scrollbar max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl">
            {/* Cabecera modal */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                  {productoActual.id
                    ? 'Editar información'
                    : 'Agregar al menú'}
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {productoActual.id
                    ? 'Editar producto'
                    : 'Nuevo producto'}
                </h2>
              </div>

              <button
                type="button"
                onClick={cerrarModal}
                disabled={guardando}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={guardarProducto}
              className="space-y-6 p-6"
            >
              {/* Información */}
              <div className="space-y-4">
                {/* Nombre */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Nombre del producto
                  </label>

                  <input
                    type="text"
                    required
                    value={
                      productoActual.nombre || ''
                    }
                    onChange={(e) =>
                      setProductoActual({
                        ...productoActual,
                        nombre:
                          e.target.value,
                      })
                    }
                    placeholder="Ej. Cappuccino"
                    className="input-field"
                  />
                </div>

                {/* Descripción */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Descripción
                  </label>

                  <textarea
                    rows={3}
                    required
                    value={
                      productoActual.descripcion ||
                      ''
                    }
                    onChange={(e) =>
                      setProductoActual({
                        ...productoActual,
                        descripcion:
                          e.target.value,
                      })
                    }
                    placeholder="Describe brevemente el producto..."
                    className="input-field resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Precio */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Precio
                    </label>

                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                        Q
                      </span>

                      <input
                        type="number"
                        step="0.01"
                        required
                        min="0"
                        value={
                          productoActual.precio ??
                          0
                        }
                        onChange={(e) =>
                          setProductoActual({
                            ...productoActual,
                            precio:
                              e.target
                                .value === ''
                                ? 0
                                : Number(
                                    e.target
                                      .value
                                  ),
                          })
                        }
                        className="input-field pl-8"
                      />
                    </div>
                  </div>

                  {/* Categoría */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Categoría
                    </label>

                    <select
                      required
                      value={
                        productoActual.categoria_id ??
                        ''
                      }
                      onChange={(e) =>
                        setProductoActual({
                          ...productoActual,
                          categoria_id:
                            Number(
                              e.target
                                .value
                            ),
                        })
                      }
                      className="input-field"
                    >
                      <option
                        value=""
                        disabled
                      >
                        Selecciona una
                        categoría
                      </option>

                      {categorias.map(
                        (categoria) => (
                          <option
                            key={
                              categoria.id
                            }
                            value={
                              categoria.id
                            }
                          >
                            {
                              categoria.nombre
                            }
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* Imagen */}
              <div>
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Imagen del producto
                  </label>

                  <p className="mt-1 text-xs text-gray-400">
                    La imagen se almacenará de
                    forma segura mediante el
                    servidor.
                  </p>
                </div>

                <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    {previewImagen ? (
                      <img
                        src={previewImagen}
                        alt="Vista previa"
                        className="h-24 w-24 flex-shrink-0 rounded-xl border border-gray-200 bg-white object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-300">
                        <ImageIcon
                          size={28}
                        />
                      </div>
                    )}

                    <div className="flex-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900">
                        <Upload size={16} />

                        Seleccionar imagen

                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const archivo =
                              e.target
                                .files?.[0];

                            if (archivo) {
                              setArchivoImagen(
                                archivo
                              );
                              setError('');
                            }
                          }}
                        />
                      </label>

                      <p className="mt-2 text-xs text-gray-400">
                        {archivoImagen
                          ? archivoImagen.name
                          : 'JPG, PNG, WEBP u otro formato de imagen compatible.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Disponibilidad */}
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                <label className="flex cursor-pointer items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Disponible para la venta
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-gray-400">
                      Cuando está activo, el
                      producto puede mostrarse a
                      los clientes.
                    </p>
                  </div>

                  <div className="relative mt-0.5">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={
                        productoActual.disponible ??
                        true
                      }
                      onChange={(e) =>
                        setProductoActual({
                          ...productoActual,
                          disponible:
                            e.target.checked,
                        })
                      }
                    />

                    <div className="h-6 w-11 rounded-full bg-gray-300 transition-colors peer-checked:bg-coffee-600" />

                    <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
                  </div>
                </label>
              </div>

              {/* Botones */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cerrarModal}
                  disabled={guardando}
                  className="btn-outline"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="btn-primary min-w-[150px]"
                >
                  {guardando ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="animate-spin"
                      />
                      Guardando...
                    </>
                  ) : productoActual.id ? (
                    <>
                      <CheckCircle2
                        size={16}
                      />
                      Guardar cambios
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Crear producto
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
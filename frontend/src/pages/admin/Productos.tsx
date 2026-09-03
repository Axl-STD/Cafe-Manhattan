import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';

import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  Image as ImageIcon,
  Package,
  Plus,
  RefreshCw,
  Search,
  Upload,
  Warehouse,
  X,
  XCircle,
} from 'lucide-react';

import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  categoria_id: number;
  categoria: string;
  stock: number;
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

type TipoMensaje =
  | 'success'
  | 'error';

interface Mensaje {
  tipo: TipoMensaje;
  texto: string;
}

export default function Productos() {
  const { tienePermiso } = useAuth();

  const puedeGestionar =
    tienePermiso('gestionar_productos');

  const [productos, setProductos] =
    useState<Producto[]>([]);

  const [categorias, setCategorias] =
    useState<Categoria[]>([]);

  const [cargando, setCargando] =
    useState(true);

  const [mensaje, setMensaje] =
    useState<Mensaje | null>(null);

  const [busqueda, setBusqueda] =
    useState('');

  const [
    filtroDisponibilidad,
    setFiltroDisponibilidad,
  ] =
    useState<FiltroDisponibilidad>(
      'Todos'
    );

  const [
    filtroCategoria,
    setFiltroCategoria,
  ] = useState('Todas');

  const [
    isModalOpen,
    setIsModalOpen,
  ] = useState(false);

  const [
    productoActual,
    setProductoActual,
  ] =
    useState<
      Partial<Producto> | null
    >(null);

  const [
    archivoImagen,
    setArchivoImagen,
  ] =
    useState<File | null>(null);

  const [guardando, setGuardando] =
    useState(false);

  /* =======================================================
     INVENTARIO
  ======================================================= */

  const [
    productoStock,
    setProductoStock,
  ] =
    useState<Producto | null>(null);

  const [
    ajusteStock,
    setAjusteStock,
  ] = useState<number>(1);

  const [
    ajustandoStock,
    setAjustandoStock,
  ] = useState(false);

  /* =======================================================
     DESACTIVACIÓN
  ======================================================= */

  const [
    productoConfirmando,
    setProductoConfirmando,
  ] =
    useState<Producto | null>(null);

  const [
    productoDesactivando,
    setProductoDesactivando,
  ] =
    useState<number | null>(null);

  /* =======================================================
     CARGA
  ======================================================= */

  useEffect(() => {
    void cargarDatos();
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

  const cargarDatos = async () => {
    try {
      if (productos.length === 0) {
        setCargando(true);
      }
      setRecargando(true);
      setMensaje(null);

      const [
        resProductos,
        resCategorias,
      ] = await Promise.all([
        api.get('/admin/productos'),
        api.get('/admin/categorias'),
      ]);

      setProductos(
        Array.isArray(
          resProductos.data
        )
          ? resProductos.data
          : []
      );

      setCategorias(
        Array.isArray(
          resCategorias.data
        )
          ? resCategorias.data
          : []
      );
    } catch (err: any) {
      console.error(
        'Error cargando productos:',
        err
      );

      mostrarMensaje(
        'error',
        err.response?.data
          ?.error ||
          'Error al cargar los productos.'
      );
    } finally {
      setCargando(false);
      setRecargando(false);
    }
  };;

  /* =======================================================
     PRODUCTO
  ======================================================= */

  const abrirModal = (
    producto?: Producto
  ) => {
    if (!puedeGestionar) {
      return;
    }

    setMensaje(null);

    if (producto) {
      setProductoActual({
        ...producto,
      });
    } else {
      setProductoActual({
        nombre: '',
        descripcion: '',
        precio: 0,
        stock: 0,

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
    if (guardando) {
      return;
    }

    setIsModalOpen(false);
    setProductoActual(null);
    setArchivoImagen(null);
  };

  const subirImagen = async (
    file: File
  ): Promise<string> => {
    const formData =
      new FormData();

    formData.append(
      'imagen',
      file
    );

    const { data } =
      await api.post(
        '/admin/upload',
        formData,
        {
          headers: {
            'Content-Type':
              'multipart/form-data',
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
    e: FormEvent
  ) => {
    e.preventDefault();

    if (
      !productoActual ||
      !puedeGestionar
    ) {
      return;
    }

    if (
      !productoActual.nombre?.trim()
    ) {
      mostrarMensaje(
        'error',
        'Debes ingresar el nombre del producto.'
      );
      return;
    }

    if (
      !productoActual.descripcion?.trim()
    ) {
      mostrarMensaje(
        'error',
        'Debes ingresar una descripción.'
      );
      return;
    }

    if (
      !productoActual.categoria_id
    ) {
      mostrarMensaje(
        'error',
        'Debes seleccionar una categoría.'
      );
      return;
    }

    if (
      productoActual.precio ===
        undefined ||
      Number(
        productoActual.precio
      ) < 0
    ) {
      mostrarMensaje(
        'error',
        'Debes ingresar un precio válido.'
      );
      return;
    }

    if (
      !productoActual.id &&
      Number(
        productoActual.stock ?? 0
      ) < 0
    ) {
      mostrarMensaje(
        'error',
        'El stock inicial no puede ser negativo.'
      );
      return;
    }

    try {
      setGuardando(true);
      setMensaje(null);

      let imagen_url =
        productoActual.imagen_url ||
        '';

      if (archivoImagen) {
        imagen_url =
          await subirImagen(
            archivoImagen
          );
      }

      const payload: {
        nombre: string;
        descripcion: string;
        precio: number;
        categoria_id: number;
        disponible: boolean;
        imagen_url: string;
        stock?: number;
      } = {
        nombre:
          productoActual.nombre.trim(),

        descripcion:
          productoActual.descripcion.trim(),

        precio: Number(
          productoActual.precio
        ),

        categoria_id: Number(
          productoActual.categoria_id
        ),

        disponible:
          productoActual.disponible ??
          true,

        imagen_url,
      };

      /*
       * El stock inicial se envía
       * únicamente al crear.
       *
       * Los productos existentes
       * utilizan PATCH /stock.
       */
      if (!productoActual.id) {
        payload.stock = Number(
          productoActual.stock ?? 0
        );
      }

      const editando =
        Boolean(
          productoActual.id
        );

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

      setIsModalOpen(false);
      setProductoActual(null);
      setArchivoImagen(null);

      await cargarDatos();

      mostrarMensaje(
        'success',
        editando
          ? 'Producto actualizado correctamente.'
          : 'Producto creado correctamente.'
      );
    } catch (err: any) {
      console.error(
        'Error guardando producto:',
        err
      );

      mostrarMensaje(
        'error',
        err.response?.data
          ?.error ||
          err.response?.data
            ?.errors?.[0]?.msg ||
          err.message ||
          'Error al guardar el producto.'
      );
    } finally {
      setGuardando(false);
    }
  };

  /* =======================================================
     DESACTIVAR
  ======================================================= */

  const solicitarDesactivacion = (
    producto: Producto
  ) => {
    if (!puedeGestionar) {
      return;
    }

    setMensaje(null);
    setProductoConfirmando(
      producto
    );
  };

  const cerrarConfirmacion = () => {
    if (
      productoDesactivando !== null
    ) {
      return;
    }

    setProductoConfirmando(
      null
    );
  };

  const desactivarProducto =
    async () => {
      if (
        !productoConfirmando ||
        !puedeGestionar
      ) {
        return;
      }

      const producto =
        productoConfirmando;

      try {
        setProductoDesactivando(
          producto.id
        );

        setMensaje(null);

        await api.delete(
          `/admin/productos/${producto.id}`
        );

        setProductos(
          (actuales) =>
            actuales.map(
              (item) =>
                item.id ===
                producto.id
                  ? {
                      ...item,
                      disponible:
                        false,
                    }
                  : item
            )
        );

        setProductoConfirmando(
          null
        );

        mostrarMensaje(
          'success',
          `"${producto.nombre}" fue desactivado correctamente.`
        );
      } catch (err: any) {
        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            'No fue posible desactivar el producto.'
        );
      } finally {
        setProductoDesactivando(
          null
        );
      }
    };

  /* =======================================================
     STOCK
  ======================================================= */

  const abrirStock = (
    producto: Producto
  ) => {
    if (!puedeGestionar) {
      return;
    }

    setMensaje(null);

    setProductoStock(
      producto
    );

    setAjusteStock(1);
  };

  const guardarAjusteStock =
    async (
      e: FormEvent
    ) => {
      e.preventDefault();

      if (
        !productoStock ||
        !puedeGestionar
      ) {
        return;
      }

      if (
        !Number.isInteger(
          ajusteStock
        ) ||
        ajusteStock === 0
      ) {
        mostrarMensaje(
          'error',
          'El ajuste debe ser un número entero distinto de cero.'
        );
        return;
      }

      if (
        productoStock.stock +
          ajusteStock <
        0
      ) {
        mostrarMensaje(
          'error',
          `No puedes retirar ${Math.abs(
            ajusteStock
          )} unidades. El producto solo tiene ${productoStock.stock}.`
        );

        return;
      }

      try {
        setAjustandoStock(
          true
        );

        setMensaje(null);

        await api.patch(
          `/admin/productos/${productoStock.id}/stock`,
          {
            cantidad:
              ajusteStock,
          }
        );

        const nombre =
          productoStock.nombre;

        setProductoStock(null);
        setAjusteStock(1);

        await cargarDatos();

        mostrarMensaje(
          'success',
          `Inventario de "${nombre}" actualizado correctamente.`
        );
      } catch (err: any) {
        console.error(
          'Error ajustando stock:',
          err
        );

        mostrarMensaje(
          'error',
          err.response?.data
            ?.error ||
            err.response?.data
              ?.errors?.[0]?.msg ||
            'No fue posible actualizar el inventario.'
        );
      } finally {
        setAjustandoStock(
          false
        );
      }
    };

  /* =======================================================
     FILTROS
  ======================================================= */

  const productosFiltrados =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      return productos.filter(
        (producto) => {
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
            filtroDisponibilidad ===
              'Todos' ||
            (filtroDisponibilidad ===
              'Activos' &&
              producto.disponible) ||
            (filtroDisponibilidad ===
              'Inactivos' &&
              !producto.disponible);

          const coincideCategoria =
            filtroCategoria ===
              'Todas' ||
            String(
              producto.categoria_id
            ) ===
              filtroCategoria;

          return (
            coincideBusqueda &&
            coincideDisponibilidad &&
            coincideCategoria
          );
        }
      );
    }, [
      productos,
      busqueda,
      filtroDisponibilidad,
      filtroCategoria,
    ]);

  const resumen = useMemo(
    () => ({
      total:
        productos.length,

      activos:
        productos.filter(
          (producto) =>
            producto.disponible
        ).length,

      sinStock:
        productos.filter(
          (producto) =>
            Number(
              producto.stock
            ) <= 0
        ).length,

      unidades:
        productos.reduce(
          (
            total,
            producto
          ) =>
            total +
            Number(
              producto.stock ||
                0
            ),
          0
        ),
    }),
    [productos]
  );

  const previewImagen =
    archivoImagen
      ? URL.createObjectURL(
          archivoImagen
        )
      : productoActual
          ?.imagen_url || '';

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="space-y-6">
      {/* ENCABEZADO */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coffee-600">
            Menú
          </p>

          <h1 className="admin-page-title">
            Gestión de Productos
          </h1>

          <p className="admin-page-description">
            {puedeGestionar
              ? 'Administra productos, precios, disponibilidad e inventario del menú.'
              : 'Consulta los productos, precios, disponibilidad e inventario del menú.'}
          </p>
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

            Nuevo producto
          </button>
        )}
      </div>

      {/* MODO CONSULTA */}

      {!puedeGestionar && (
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
              Puedes consultar
              productos e inventario,
              pero tu rol no tiene
              permisos para modificarlos.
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

      {/* RESUMEN */}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ResumenCard
          icon={
            <Package
              size={18}
            />
          }
          label="Productos"
          value={resumen.total}
          description="Registrados"
        />

        <ResumenCard
          icon={
            <CheckCircle2
              size={18}
            />
          }
          label="Disponibles"
          value={
            resumen.activos
          }
          description="Habilitados"
          variant="green"
        />

        <ResumenCard
          icon={
            <XCircle
              size={18}
            />
          }
          label="Sin stock"
          value={
            resumen.sinStock
          }
          description="Requieren inventario"
          variant="red"
        />

        <ResumenCard
          icon={
            <Warehouse
              size={18}
            />
          }
          label="Inventario"
          value={
            resumen.unidades
          }
          description="Unidades totales"
          variant="coffee"
        />
      </section>

      {/* TABLA */}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 xl:flex-row xl:items-center xl:justify-between">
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
              placeholder="Buscar producto..."
              className="admin-search pl-10"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={
                filtroCategoria
              }
              onChange={(e) =>
                setFiltroCategoria(
                  e.target.value
                )
              }
              className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-600 outline-none"
            >
              <option value="Todas">
                Todas las categorías
              </option>

              {categorias.map(
                (categoria) => (
                  <option
                    key={
                      categoria.id
                    }
                    value={String(
                      categoria.id
                    )}
                  >
                    {
                      categoria.nombre
                    }
                  </option>
                )
              )}
            </select>

            <select
              value={
                filtroDisponibilidad
              }
              onChange={(e) =>
                setFiltroDisponibilidad(
                  e.target
                    .value as FiltroDisponibilidad
                )
              }
              className="rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-600 outline-none"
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

            <button
              type="button"
              onClick={() =>
                void cargarDatos()
              }
              disabled={
                cargando
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-50"
            >
              <RefreshCw
                size={16}
                className={
                  cargando
                    ? 'animate-spin'
                    : ''
                }
              />

              Actualizar
            </button>
          </div>
        </div>

        <div className="admin-scrollbar overflow-x-auto">
          {cargando ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3, 4].map(
                (item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-xl bg-gray-100"
                  />
                )
              )}
            </div>
          ) : productosFiltrados.length >
            0 ? (
            <table className="w-full min-w-[950px] text-left">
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
                    Stock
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
                {productosFiltrados.map(
                  (producto) => (
                    <tr
                      key={
                        producto.id
                      }
                      className="hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          {producto.imagen_url ? (
                            <img
                              src={
                                producto.imagen_url
                              }
                              alt={
                                producto.nombre
                              }
                              className="h-12 w-12 rounded-xl border border-gray-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                              <ImageIcon
                                size={
                                  20
                                }
                              />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-gray-900">
                              {
                                producto.nombre
                              }
                            </p>

                            <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                              {producto.descripcion ||
                                'Sin descripción'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600">
                          {producto.categoria ||
                            'Sin categoría'}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-semibold text-gray-900">
                        Q
                        {Number(
                          producto.precio
                        ).toFixed(
                          2
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {puedeGestionar ? (
                          <button
                            type="button"
                            onClick={() =>
                              abrirStock(
                                producto
                              )
                            }
                            title="Ajustar inventario"
                            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                              Number(
                                producto.stock
                              ) <= 0
                                ? 'border-red-200 bg-red-50 text-red-600'
                                : Number(
                                      producto.stock
                                    ) <=
                                    5
                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <Warehouse
                              size={
                                15
                              }
                            />

                            {
                              producto.stock
                            }{' '}
                            uds.
                          </button>
                        ) : (
                          <StockBadge
                            stock={
                              producto.stock
                            }
                          />
                        )}
                      </td>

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

                      {puedeGestionar && (
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                abrirStock(
                                  producto
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50"
                              title="Ajustar inventario"
                            >
                              <Warehouse
                                size={
                                  16
                                }
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                abrirModal(
                                  producto
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition-colors hover:bg-coffee-50 hover:text-coffee-700"
                              title="Editar producto"
                            >
                              <Edit3
                                size={
                                  16
                                }
                              />
                            </button>

                            {producto.disponible && (
                              <button
                                type="button"
                                onClick={() =>
                                  solicitarDesactivacion(
                                    producto
                                  )
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600"
                                title="Desactivar producto"
                              >
                                <XCircle
                                  size={
                                    16
                                  }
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
          ) : (
            <EmptyProducts />
          )}
        </div>
      </section>

      {/* =================================================
          MODAL PRODUCTO
      ================================================= */}

      {isModalOpen &&
        productoActual &&
        puedeGestionar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <div className="admin-scrollbar max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                    {productoActual.id
                      ? 'Editar información'
                      : 'Agregar al menú'}
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    {productoActual.id
                      ? 'Editar producto'
                      : 'Nuevo producto'}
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
                  className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Cerrar"
                >
                  <X
                    size={20}
                  />
                </button>
              </div>

              <form
                onSubmit={
                  guardarProducto
                }
                className="space-y-5 p-6"
              >
                <Campo label="Nombre">
                  <input
                    required
                    value={
                      productoActual.nombre ||
                      ''
                    }
                    onChange={(e) =>
                      setProductoActual(
                        {
                          ...productoActual,
                          nombre:
                            e
                              .target
                              .value,
                        }
                      )
                    }
                    className="input-field"
                  />
                </Campo>

                <Campo label="Descripción">
                  <textarea
                    required
                    rows={3}
                    value={
                      productoActual.descripcion ||
                      ''
                    }
                    onChange={(e) =>
                      setProductoActual(
                        {
                          ...productoActual,
                          descripcion:
                            e
                              .target
                              .value,
                        }
                      )
                    }
                    className="input-field resize-none"
                  />
                </Campo>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo label="Precio">
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={
                        productoActual.precio ??
                        0
                      }
                      onChange={(
                        e
                      ) =>
                        setProductoActual(
                          {
                            ...productoActual,
                            precio:
                              Number(
                                e
                                  .target
                                  .value
                              ),
                          }
                        )
                      }
                      className="input-field"
                    />
                  </Campo>

                  <Campo label="Categoría">
                    <select
                      required
                      value={
                        productoActual.categoria_id ??
                        ''
                      }
                      onChange={(
                        e
                      ) =>
                        setProductoActual(
                          {
                            ...productoActual,
                            categoria_id:
                              Number(
                                e
                                  .target
                                  .value
                              ),
                          }
                        )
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
                        (
                          categoria
                        ) => (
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
                  </Campo>
                </div>

                {/* STOCK INICIAL */}

                {!productoActual.id && (
                  <Campo label="Stock inicial">
                    <input
                      type="number"
                      required
                      min="0"
                      step="1"
                      value={
                        productoActual.stock ??
                        0
                      }
                      onChange={(
                        e
                      ) =>
                        setProductoActual(
                          {
                            ...productoActual,
                            stock:
                              Number(
                                e
                                  .target
                                  .value
                              ),
                          }
                        )
                      }
                      className="input-field"
                    />

                    <p className="mt-2 text-xs text-gray-400">
                      Después podrás
                      modificar el
                      inventario desde
                      la tabla de
                      productos.
                    </p>
                  </Campo>
                )}

                {/* IMAGEN */}

                <Campo label="Imagen">
                  <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4">
                    <div className="flex gap-4">
                      {previewImagen ? (
                        <img
                          src={
                            previewImagen
                          }
                          alt="Vista previa"
                          className="h-24 w-24 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-white text-gray-300">
                          <ImageIcon
                            size={
                              28
                            }
                          />
                        </div>
                      )}

                      <div className="flex items-center">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium transition-colors hover:bg-gray-50">
                          <Upload
                            size={
                              16
                            }
                          />

                          Seleccionar
                          imagen

                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(
                              e
                            ) => {
                              const file =
                                e
                                  .target
                                  .files?.[0];

                              if (
                                file
                              ) {
                                setArchivoImagen(
                                  file
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </Campo>

                {/* DISPONIBILIDAD */}

                <label className="flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 p-4">
                  <div>
                    <p className="text-sm font-semibold">
                      Disponible para
                      la venta
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Habilita o
                      deshabilita el
                      producto
                      manualmente.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={
                      productoActual.disponible ??
                      true
                    }
                    onChange={(
                      e
                    ) =>
                      setProductoActual(
                        {
                          ...productoActual,
                          disponible:
                            e
                              .target
                              .checked,
                        }
                      )
                    }
                    className="h-5 w-5"
                  />
                </label>

                <div className="flex justify-end gap-3 border-t pt-5">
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
                    className="btn-primary"
                  >
                    {guardando ? (
                      <RefreshCw
                        size={
                          16
                        }
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCircle2
                        size={
                          16
                        }
                      />
                    )}

                    {productoActual.id
                      ? 'Guardar cambios'
                      : 'Crear producto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* =================================================
          MODAL INVENTARIO
      ================================================= */}

      {productoStock &&
        puedeGestionar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b px-6 py-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-coffee-600">
                    Inventario
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    {
                      productoStock.nombre
                    }
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setProductoStock(
                      null
                    )
                  }
                  disabled={
                    ajustandoStock
                  }
                  className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Cerrar"
                >
                  <X
                    size={20}
                  />
                </button>
              </div>

              <form
                onSubmit={
                  guardarAjusteStock
                }
                className="space-y-5 p-6"
              >
                <div className="rounded-2xl bg-gray-50 p-5 text-center">
                  <p className="text-sm text-gray-500">
                    Stock actual
                  </p>

                  <p className="mt-2 text-4xl font-bold text-gray-950">
                    {
                      productoStock.stock
                    }
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    unidades
                  </p>
                </div>

                <Campo label="Ajuste de inventario">
                  <input
                    type="number"
                    step="1"
                    value={
                      ajusteStock
                    }
                    onChange={(e) =>
                      setAjusteStock(
                        Number(
                          e
                            .target
                            .value
                        )
                      )
                    }
                    className="input-field"
                  />

                  <p className="mt-2 text-xs text-gray-400">
                    Usa un número
                    positivo para
                    reabastecer y
                    negativo para
                    registrar una
                    salida o merma.
                  </p>
                </Campo>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    5,
                    10,
                    -1,
                    -5,
                  ].map(
                    (valor) => (
                      <button
                        key={
                          valor
                        }
                        type="button"
                        onClick={() =>
                          setAjusteStock(
                            valor
                          )
                        }
                        className="rounded-xl border border-gray-200 py-2 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50"
                      >
                        {valor > 0
                          ? '+'
                          : ''}
                        {valor}
                      </button>
                    )
                  )}
                </div>

                <div className="rounded-xl bg-coffee-50 p-4 text-sm text-coffee-800">
                  Nuevo stock:{' '}
                  <strong>
                    {Math.max(
                      0,
                      productoStock.stock +
                        ajusteStock
                    )}
                  </strong>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setProductoStock(
                        null
                      )
                    }
                    disabled={
                      ajustandoStock
                    }
                    className="btn-outline"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    disabled={
                      ajustandoStock
                    }
                    className="btn-primary"
                  >
                    {ajustandoStock ? (
                      <RefreshCw
                        size={
                          16
                        }
                        className="animate-spin"
                      />
                    ) : (
                      <Warehouse
                        size={
                          16
                        }
                      />
                    )}

                    Actualizar stock
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* =================================================
          CONFIRMACIÓN DESACTIVAR
      ================================================= */}

      {productoConfirmando &&
        puedeGestionar && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500">
                <XCircle
                  size={23}
                />
              </div>

              <h3 className="text-xl font-bold text-gray-950">
                Desactivar producto
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                ¿Deseas desactivar{' '}
                <strong className="text-gray-800">
                  {
                    productoConfirmando.nombre
                  }
                </strong>
                ? El producto dejará de
                estar disponible para
                los clientes.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={
                    cerrarConfirmacion
                  }
                  disabled={
                    productoDesactivando !==
                    null
                  }
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void desactivarProducto()
                  }
                  disabled={
                    productoDesactivando !==
                    null
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {productoDesactivando !==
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

                  {productoDesactivando !==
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
   AUXILIARES
========================================================= */

function Campo({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>

      {children}
    </div>
  );
}

function StockBadge({
  stock,
}: {
  stock: number;
}) {
  const cantidad =
    Number(stock);

  const estilo =
    cantidad <= 0
      ? 'border-red-200 bg-red-50 text-red-600'
      : cantidad <= 5
        ? 'border-amber-200 bg-amber-50 text-amber-700'
        : 'border-gray-200 bg-white text-gray-700';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${estilo}`}
    >
      <Warehouse
        size={15}
      />

      {cantidad} uds.
    </span>
  );
}

function ResumenCard({
  icon,
  label,
  value,
  description,
  variant = 'default',
}: {
  icon: ReactNode;
  label: string;
  value: number;
  description: string;
  variant?:
    | 'default'
    | 'green'
    | 'red'
    | 'coffee';
}) {
  const variants = {
    default:
      'bg-gray-100 text-gray-600',

    green:
      'bg-emerald-50 text-emerald-600',

    red:
      'bg-red-50 text-red-500',

    coffee:
      'bg-coffee-50 text-coffee-700',
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${variants[variant]}`}
      >
        {icon}
      </div>

      <p className="mt-4 text-xs text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold">
        {value}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
}

function EmptyProducts() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        <Package
          size={23}
        />
      </div>

      <h3 className="mt-4 font-semibold">
        No encontramos productos
      </h3>

      <p className="mt-1 text-sm text-gray-400">
        No existen productos que
        coincidan con los filtros
        seleccionados.
      </p>
    </div>
  );
}
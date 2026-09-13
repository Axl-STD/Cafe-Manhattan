import { useState, useEffect, useMemo } from 'react';
import { ShoppingBag, Search, Coffee, X, Plus, Minus, Truck, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  categoria: string;
  stock?: number;
}

interface Promocion {
  id: number;
  nombre: string;
  descripcion: string;
  descuento_porcentaje: number;
  imagen_url?: string;
  precio?: number;
  is_applied?: boolean;  // Tarea 2B.2: indica si esta promo ya fue aplicada al carrito activo
}

/* Skeleton de carga para producto */
function SkeletonCard() {
  return (
    <div className="bg-white/70 backdrop-blur-3xl rounded-[2rem] border border-white/80 p-5 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] flex flex-col gap-3 animate-pulse">
      <div className="h-40 sm:h-44 rounded-xl bg-stone-200/70"></div>
      <div className="h-4 w-2/3 rounded-full bg-stone-200/70"></div>
      <div className="h-3 w-1/3 rounded-full bg-stone-200/50"></div>
      <div className="h-3 w-full rounded-full bg-stone-200/40"></div>
      <div className="h-3 w-4/5 rounded-full bg-stone-200/40 mb-2"></div>
      <div className="h-10 rounded-xl bg-stone-200/60"></div>
    </div>
  );
}

export default function Menu() {
  const [productos, setProductos] = useState<Producto[]>(() => {
    try {
      const cached = localStorage.getItem('manhattan_menu_productos');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [promociones, setPromociones] = useState<Promocion[]>(() => {
    try {
      const cached = localStorage.getItem('manhattan_menu_promociones');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [categoriaActiva, setCategoriaActiva] = useState<string>('Todos');
  const [busqueda, setBusqueda] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(() => {
    try {
      const cachedProds = localStorage.getItem('manhattan_menu_productos');
      return !cachedProds; // Si hay caché, no mostramos cargando inicialmente
    } catch {
      return true;
    }
  });
  const [modalStockInfo, setModalStockInfo] = useState<{ nombre: string; stock: number } | null>(null);
  const { agregarAlCarrito, actualizarCantidad, removerDelCarrito, items, promocionAplicada, aplicarPromocion, removerPromocion } = useCart();

  const [categorias, setCategorias] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem('manhattan_menu_categorias');
      return cached ? JSON.parse(cached) : [
        'Todos',
        'Bebidas Calientes',
        'Bebidas Frías',
        'Postres',
        'Panes',
        'Promociones'
      ];
    } catch {
      return [
        'Todos',
        'Bebidas Calientes',
        'Bebidas Frías',
        'Postres',
        'Panes',
        'Promociones'
      ];
    }
  });

  useEffect(() => {
    let montado = true;

    const obtenerDatos = async () => {
      try {
        const [resProductos, resPromos, resCategorias] = await Promise.all([
          api.get('/productos'),
          api.get('/promociones'),
          api.get('/categorias').catch(() => ({ data: [] }))
        ]);
        if (montado) {
          const prodsConStock = (resProductos.data || []).map((p: any) => ({
            ...p,
            stock: Number(p.stock ?? 0)
          }));
          setProductos(prodsConStock);
          setPromociones(resPromos.data || []);

          // Construcción dinámica de la lista de categorías (incluyendo nuevas creadas en BD/productos)
          const baseCats = ['Bebidas Calientes', 'Bebidas Frías', 'Postres', 'Panes'];
          const catsBD = Array.isArray(resCategorias.data)
            ? resCategorias.data.map((c: any) => c.nombre).filter(Boolean)
            : [];
          const catsProds = prodsConStock.map((p: any) => p.categoria).filter(Boolean);

          const nuevasCats = Array.from(new Set([...catsBD, ...catsProds])).filter(
            (c: string) => !baseCats.includes(c) && c !== 'Todos' && c !== 'Promociones'
          );

          const listaCompletaCats = ['Todos', ...baseCats, ...nuevasCats, 'Promociones'];
          setCategorias(listaCompletaCats);

          setCargando(false);
          
          // Guardar en caché para carga instantánea en próximas visitas
          try {
            localStorage.setItem('manhattan_menu_productos', JSON.stringify(prodsConStock));
            localStorage.setItem('manhattan_menu_promociones', JSON.stringify(resPromos.data || []));
            localStorage.setItem('manhattan_menu_categorias', JSON.stringify(listaCompletaCats));
          } catch (e) {
            console.error("Error guardando caché del menú", e);
          }
        }
      } catch (error) {
        console.error("Error cargando el menú", error);
        if (montado) setCargando(false);
      }
    };

    obtenerDatos();
    const intervalo = setInterval(obtenerDatos, 10000);

    const handleStockUpdate = () => obtenerDatos();
    window.addEventListener('stockUpdated', handleStockUpdate);

    return () => {
      montado = false;
      clearInterval(intervalo);
      window.removeEventListener('stockUpdated', handleStockUpdate);
    };
  }, []);

  const productosFiltrados = useMemo(() => {
    return productos.filter(p => {
      const coincideCategoria = categoriaActiva === 'Todos' || p.categoria === categoriaActiva;
      const coincideBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                               p.descripcion.toLowerCase().includes(busqueda.toLowerCase());
      return coincideCategoria && coincideBusqueda;
    });
  }, [productos, categoriaActiva, busqueda]);

  return (
    <div className="flex-grow py-10 px-4 sm:px-6 lg:px-8 text-[#382320] min-h-[85vh] animate-fade-in relative overflow-hidden">

      {/* Luz ambiental suave central */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-[#8c6756]/8 rounded-full blur-[130px]"></div>
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10">

        {/* Encabezado */}
        <div className="text-center animate-fade-in mb-6">
          <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-[#382320] tracking-tight">
            ¿Listo para ordenar?
          </h1>
        </div>

        {/* Barra de Búsqueda */}
        <div className="max-w-xl mx-auto mb-8 relative animate-slide-up">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Buscar bebidas, postres, café..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-full bg-white/70 backdrop-blur-3xl border border-white/80 shadow-xs text-[#382320] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#382320]/20 focus:bg-white transition-all duration-300 font-medium text-xs sm:text-sm"
          />
        </div>

        {/* Categorías en Píldoras */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-8 animate-slide-up">
          {categorias.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoriaActiva(cat)}
              className={`px-4 py-2 rounded-full font-extrabold text-[11px] uppercase tracking-wider transition-all duration-300 shadow-2xs cursor-pointer whitespace-nowrap ${
                categoriaActiva === cat
                  ? 'bg-[#382320] text-white shadow-md border border-[#4e362e]'
                  : 'bg-white/70 backdrop-blur-2xl text-[#382320] border border-white/80 hover:bg-white hover:shadow-xs'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid de productos o skeletons */}
        {cargando ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 animate-slide-up">
            {categoriaActiva === "Promociones" ? (
              promociones.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-16 text-[#382320] bg-white/70 rounded-[2rem] backdrop-blur-3xl shadow-xs border border-white/80 animate-fade-in text-center">
                  <Tag size={44} className="mb-3 text-stone-300" />
                  <p className="text-xl font-extrabold font-display mb-1">Sin promociones activas</p>
                  <p className="text-stone-500 font-medium text-xs">Vuelve pronto, siempre hay algo nuevo.</p>
                </div>
              ) : (
                promociones.map(promo => {
                  const estaAplicada = promocionAplicada?.id === promo.id || promocionAplicada?.nombre === promo.nombre;
                  const carritoVacio = items.length === 0;

                  return (
                    <div
                      key={promo.id}
                      className="bg-white/70 backdrop-blur-3xl rounded-[2rem] border border-white/80 p-5 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-lg transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between text-[#382320]"
                    >
                      <div>
                        <div className="relative h-40 rounded-xl overflow-hidden mb-4 bg-white/60 border border-white/80 shadow-2xs group">
                          {promo.imagen_url ? (
                            <img
                              src={promo.imagen_url}
                              alt={promo.nombre}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                          ) : (
                            <div className="w-full h-full bg-stone-100 flex items-center justify-center text-stone-400">
                              <Coffee size={28} />
                            </div>
                          )}
                          <div className="absolute top-2.5 right-2.5 bg-[#382320] text-white font-black text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-xs border border-[#4e362e]">
                            {promo.descuento_porcentaje}% OFF
                          </div>
                        </div>

                        <h3 className="text-base font-extrabold text-[#382320] font-display tracking-tight mb-1 truncate">
                          {promo.nombre}
                        </h3>

                        <p className="text-stone-500 text-xs font-medium leading-relaxed mb-4 line-clamp-2">
                          {promo.descripcion}
                        </p>
                      </div>

                      {/* Botones profesionales de tienda */}
                      {promo.is_applied ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2.5 rounded-xl font-extrabold text-[11px] uppercase tracking-wider bg-stone-200/80 text-stone-500 border border-stone-300/60 cursor-not-allowed text-center"
                        >
                          UTILIZADO
                        </button>
                      ) : estaAplicada ? (
                        <button
                          type="button"
                          onClick={() => removerPromocion()}
                          className="w-full py-2.5 rounded-xl font-extrabold text-[11px] uppercase tracking-wider transition-all shadow-xs active:scale-95 cursor-pointer bg-[#382320] hover:bg-[#4e362e] text-white border border-[#4e362e]"
                        >
                          No aplicar
                        </button>
                      ) : carritoVacio ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2.5 rounded-xl font-extrabold text-[10px] uppercase tracking-wider bg-stone-200/80 text-stone-500 border border-stone-300/60 cursor-not-allowed text-center"
                        >
                          Agrega productos para aplicarlo
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => aplicarPromocion({
                            id: promo.id,
                            nombre: promo.nombre,
                            descuento_porcentaje: Number(promo.descuento_porcentaje)
                          })}
                          className="w-full py-2.5 rounded-xl font-extrabold text-[11px] uppercase tracking-wider transition-all shadow-xs active:scale-95 cursor-pointer bg-[#382320] hover:bg-[#4e362e] text-white border border-[#4e362e]"
                        >
                          Aplicar
                        </button>
                      )}
                    </div>
                  );
                })
              )
            ) : (
              productosFiltrados.map(producto => {
                const stockMax = producto.stock !== undefined ? Number(producto.stock) : 9999;
                const sinStock = stockMax <= 0;
                const existente = items.find(i => Number(i.id) === Number(producto.id) && !i.es_canje);

                return (
                  <div
                    key={producto.id}
                    className={`bg-white/70 backdrop-blur-3xl rounded-[2rem] border border-white/80 p-5 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] transition-all duration-500 flex flex-col justify-between text-[#382320] ${
                      sinStock ? 'opacity-70 grayscale-[30%]' : 'hover:shadow-lg hover:-translate-y-1 group'
                    }`}
                  >
                    <div>
                      <div className="relative h-40 sm:h-44 rounded-xl overflow-hidden mb-4 bg-white/60 border border-white/80 shadow-2xs">
                        <img
                          src={producto.imagen_url || "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=500"}
                          alt={producto.nombre}
                          loading="lazy"
                          className={`w-full h-full object-cover ${sinStock ? '' : 'group-hover:scale-105'} transition-transform duration-700`}
                        />
                        {sinStock && (
                          <div className="absolute inset-0 bg-black/35 backdrop-blur-xs flex items-center justify-center p-2">
                            <span className="bg-white/95 backdrop-blur-md text-[#382320] font-black text-[10px] px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1.5 border border-white">
                              <Truck size={13} className="text-[#8c6756]" /> En camino...
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="text-base font-extrabold text-[#382320] font-display tracking-tight mb-0.5 truncate">
                        {producto.nombre}
                      </h3>

                      <div className="text-sm font-extrabold text-[#8c6756] font-display mb-2">
                        Q{Number(producto.precio).toFixed(2)}
                      </div>

                      <p className="text-stone-500 text-xs font-medium leading-relaxed mb-4 line-clamp-2">
                        {producto.descripcion}
                      </p>
                    </div>

                    {sinStock ? (
                      <button
                        disabled
                        className="w-full py-2.5 px-3 rounded-xl font-extrabold text-[10px] uppercase tracking-wider bg-stone-200/60 text-stone-400 cursor-not-allowed flex justify-center items-center gap-1.5 border border-stone-300/50"
                      >
                        <Truck size={13} /> En camino...
                      </button>
                    ) : existente && existente.cantidad > 0 ? (
                      <div className="w-full bg-[#382320] text-white rounded-xl p-1 shadow-xs border border-[#4e362e] flex items-center justify-between transition-all duration-300">
                        <button
                          onClick={() => {
                            if (existente.cantidad <= 1) {
                              removerDelCarrito(producto.id);
                            } else {
                              actualizarCantidad(producto.id, existente.cantidad - 1, stockMax);
                            }
                          }}
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 active:scale-90 text-white flex items-center justify-center transition-all cursor-pointer"
                          title="Quitar una unidad"
                        >
                          <Minus size={14} strokeWidth={2.5} />
                        </button>

                        <div className="flex items-center gap-1">
                          <span className="font-display font-black text-sm text-white">{existente.cantidad}</span>
                          <span className="text-[10px] text-stone-300 font-bold">en Carrito</span>
                        </div>

                        <button
                          onClick={() => {
                            if (existente.cantidad >= stockMax) {
                              setModalStockInfo({ nombre: producto.nombre, stock: stockMax });
                              return;
                            }
                            actualizarCantidad(producto.id, existente.cantidad + 1, stockMax);
                          }}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                            existente.cantidad >= stockMax
                              ? 'bg-white/20 text-stone-300 cursor-not-allowed'
                              : 'bg-white text-[#382320] hover:bg-stone-100 active:scale-90 shadow-2xs'
                          }`}
                          title={existente.cantidad >= stockMax ? `Disponibilidad máxima alcanzada (${stockMax})` : 'Agregar otra unidad'}
                        >
                          <Plus size={14} strokeWidth={2.5} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (1 > stockMax) {
                            setModalStockInfo({ nombre: producto.nombre, stock: stockMax });
                            return;
                          }
                          agregarAlCarrito({
                            id: producto.id,
                            nombre: producto.nombre,
                            precio: Number(producto.precio),
                            imagen: producto.imagen_url || "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=500",
                            cantidad: 1,
                            stock: stockMax
                          });
                        }}
                        className="w-full py-2.5 px-3 rounded-xl font-extrabold text-[11px] uppercase tracking-wider bg-[#382320] hover:bg-[#4e362e] text-white active:scale-95 transition-all duration-300 flex justify-center items-center gap-2 shadow-xs cursor-pointer border border-[#4e362e]"
                      >
                        <ShoppingBag size={15} />
                        <span>Agregar</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}

            {categoriaActiva !== "Promociones" && productosFiltrados.length === 0 && !cargando && (
              <div className="col-span-full flex flex-col items-center justify-center py-16 text-[#382320] bg-white/70 rounded-[2rem] backdrop-blur-3xl shadow-xs border border-white/80 animate-fade-in text-center">
                <Search size={44} className="mb-3 text-stone-400" />
                <p className="text-xl font-extrabold font-display mb-1">No encontramos lo que buscas</p>
                <p className="text-stone-500 font-medium text-xs">Intenta con otros términos de búsqueda o cambia de categoría.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de Límite de Stock */}
      {modalStockInfo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xl animate-fade-in overflow-y-auto"
          onClick={() => setModalStockInfo(null)}
        >
          <div
            className="bg-white/80 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-2xl relative text-center border border-white/90 animate-slide-up my-auto text-[#382320]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setModalStockInfo(null)}
              className="absolute top-5 right-5 text-stone-500 hover:text-[#382320] bg-stone-100 hover:bg-stone-200 rounded-full p-2 transition-all cursor-pointer shadow-xs"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>

            <div className="w-16 h-16 bg-[#382320] text-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg border border-[#4e362e]">
              <Coffee size={32} />
            </div>

            <h3 className="text-2xl font-extrabold text-[#382320] mb-2 font-display tracking-tight">
              Disponibilidad Exclusiva
            </h3>

            <p className="text-stone-500 text-xs font-medium leading-relaxed mb-6">
              Nuestros productos artesanales son recién preparados. En este momento solo contamos con <strong className="text-[#382320] font-extrabold">{modalStockInfo.stock} {modalStockInfo.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}</strong> de <span className="font-extrabold text-[#382320]">"{modalStockInfo.nombre}"</span>.
            </p>

            <button
              onClick={() => setModalStockInfo(null)}
              className="w-full py-3.5 bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer border border-[#4e362e]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

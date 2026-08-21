import { useState, useEffect, useMemo } from 'react';
import { ShoppingBag, Search, AlertCircle, Coffee, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';

/* Interfaz para definir la estructura de los productos */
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
}

export default function Menu() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<string>('Todos');
  const [busqueda, setBusqueda] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(true);
  const [modalStockInfo, setModalStockInfo] = useState<{ nombre: string; stock: number } | null>(null);
  const { agregarAlCarrito, items } = useCart();

  const categorias = [
    'Todos',
    'Bebidas Calientes',
    'Bebidas Frías',
    'Postres',
    'Panes',
    'Promociones'
  ];

  /* Obtención de datos desde el backend con polling continuo y evento stockUpdated */
  useEffect(() => {
    let montado = true;

    const obtenerDatos = async () => {
      try {
        const [resProductos, resPromos] = await Promise.all([
          api.get('/productos'),
          api.get('/promociones')
        ]);
        if (montado) {
          const prodsConStock = (resProductos.data || []).map((p: any) => ({
            ...p,
            stock: Number(p.stock ?? 0)
          }));
          setProductos(prodsConStock);
          setPromociones(resPromos.data || []);
          setCargando(false);
        }
      } catch (error) {
        console.error("Error cargando el menú", error);
      } finally {
        if (montado) setCargando(false);
      }
    };

    obtenerDatos();
    const intervalo = setInterval(obtenerDatos, 8000);

    const handleStockUpdate = () => {
      obtenerDatos();
    };

    window.addEventListener('stockUpdated', handleStockUpdate);
    window.addEventListener('storage', handleStockUpdate);

    return () => {
      montado = false;
      clearInterval(intervalo);
      window.removeEventListener('stockUpdated', handleStockUpdate);
      window.removeEventListener('storage', handleStockUpdate);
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
    <div className="relative flex-grow min-h-screen flex flex-col">
      {/* Fondo de pantalla completa fijo */}
      <div className="fixed inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
          alt="Café Espresso" 
          className="w-full h-full object-cover scale-105 transition-transform duration-[10000ms] hover:scale-100"
        />
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      <div className="relative z-10 flex-grow flex flex-col pt-16 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          
          {/* Título Principal */}
          <div className="text-center animate-fade-in mb-10 mt-8">
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 drop-shadow-lg tracking-tight">
              Nuestro Menú
            </h1>
            <p className="text-white/95 max-w-2xl mx-auto text-lg md:text-xl drop-shadow-md font-medium">
              Descubre nuestra selección premium preparada especialmente para ti.
            </p>
          </div>

          {/* Barra de Búsqueda */}
          <div className="max-w-xl mx-auto mb-10 relative animate-slide-up">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="text-coffee-600" size={20} />
            </div>
            <input
              type="text"
              placeholder="Buscar bebidas, postres..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-12 pr-4 py-3 sm:py-4 rounded-full bg-white/90 backdrop-blur-md border border-white/40 shadow-lg text-coffee-900 placeholder-coffee-400 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-all duration-300"
            />
          </div>

          {/* Contenedor Glassmorphism para los Productos */}
          <div className="bg-white/10 backdrop-blur-xl rounded-[2.5rem] p-6 sm:p-10 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] border border-white/20 animate-slide-up transition-all duration-500 min-h-[500px]">
            
            {/* Navegación de Categorías */}
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-12">
              {categorias.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoriaActiva(cat)}
                  className={`px-5 py-2.5 rounded-full font-medium transition-all duration-300 shadow-sm whitespace-nowrap ${
                    categoriaActiva === cat
                      ? 'bg-coffee-600 text-white scale-105 shadow-md ring-2 ring-coffee-400 ring-offset-2 ring-offset-transparent'
                      : 'bg-white/85 text-coffee-900 border border-white/50 hover:bg-white hover:scale-105 hover:shadow-md'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Listado de Productos */}
            {cargando ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {categoriaActiva === "Promociones" ? (
                  promociones.map((promo) => (
                    <div
                      key={promo.id}
                      className="bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group border border-white/50 flex flex-col"
                    >
                      <div className="relative h-56 bg-gradient-to-br from-coffee-950 via-coffee-900 to-[#36221c] flex items-center justify-center p-6 text-white overflow-hidden">
                        {promo.imagen_url ? (
                          <img
                            src={promo.imagen_url}
                            alt={promo.nombre}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-[radial-[#d4af37]_1px,transparent_1px] [background-size:16px_16px] opacity-10"></div>
                        )}
                        <div className="relative z-10 text-center flex flex-col items-center">
                          <div className="text-5xl font-black text-amber-300 font-display drop-shadow-lg">
                            {Number(promo.descuento_porcentaje || 0).toFixed(0)}% OFF
                          </div>
                        </div>
                      </div>

                      <div className="p-6 flex flex-col flex-grow bg-white">
                        <h3 className="text-xl font-bold text-coffee-950 font-display mb-2">
                          {promo.nombre}
                        </h3>

                        <p className="text-coffee-700/80 text-sm flex-grow mb-6">
                          {promo.descripcion}
                        </p>

                        <button
                          onClick={() => setCategoriaActiva('Todos')}
                          className="w-full py-3 rounded-xl bg-coffee-900 hover:bg-coffee-800 text-white font-medium transition-all shadow-md flex justify-center items-center gap-2"
                        >
                          Ver Productos del Menú
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  productosFiltrados.map(producto => {
                    const sinStock = Number(producto.stock ?? 0) <= 0;

                    return (
                      <div
                        key={producto.id}
                        className={`bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg transition-all duration-300 border border-white/50 flex flex-col ${
                          sinStock ? 'opacity-80 grayscale-[25%]' : 'hover:shadow-2xl hover:-translate-y-2 group'
                        }`}
                      >
                        <div className="relative h-64 overflow-hidden">
                          <img
                            src={producto.imagen_url || "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=500"}
                            alt={producto.nombre}
                            className={`w-full h-full object-cover ${sinStock ? '' : 'group-hover:scale-110'} transition-transform duration-700`}
                          />

                          {sinStock ? (
                            <div className="absolute top-4 right-4 bg-red-600 text-white font-black text-xs px-3 py-1.5 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-1">
                              <AlertCircle size={14} /> AGOTADO
                            </div>
                          ) : (
                            <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300"></div>
                          )}
                        </div>

                        <div className="p-6 flex flex-col flex-grow">
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="text-xl font-bold text-coffee-950 font-display">
                              {producto.nombre}
                            </h3>

                            <span className="text-lg font-bold text-coffee-700 bg-coffee-50 px-3 py-1 rounded-full">
                              Q{Number(producto.precio).toFixed(2)}
                            </span>
                          </div>

                          <p className="text-coffee-700/80 text-sm mb-6 flex-grow">
                            {producto.descripcion}
                          </p>

                          <button
                            disabled={sinStock}
                            onClick={() => {
                              if (sinStock) return;

                              const existente = items.find(i => Number(i.id) === Number(producto.id));
                              const stockMax = producto.stock !== undefined ? Number(producto.stock) : 9999;
                              const cantidadEnCarrito = existente ? existente.cantidad : 0;

                              if (cantidadEnCarrito >= stockMax) {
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
                            className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-300 flex justify-center items-center gap-2 shadow-md ${
                              sinStock 
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' 
                                : 'bg-coffee-900 text-white hover:bg-coffee-800 hover:shadow-lg active:scale-95'
                            }`}
                          >
                            <ShoppingBag size={18} />
                            {sinStock ? 'Agotado (Sin Stock)' : 'Agregar al Carrito'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
                {categoriaActiva !== "Promociones" && productosFiltrados.length === 0 && (
                  <div className="col-span-full flex flex-col items-center justify-center py-20 text-white bg-black/20 rounded-3xl backdrop-blur-md shadow-inner border border-white/10 animate-fade-in">
                    <Search size={56} className="mb-4 opacity-70" />
                    <p className="text-2xl font-medium drop-shadow-sm mb-2">No encontramos lo que buscas</p>
                    <p className="text-white/80">Intenta con otros términos o cambia de categoría.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Emergente Estilo Apple Glassmorphism de Límite de Stock en Menú */}
      {modalStockInfo && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-lg animate-fade-in"
          onClick={() => setModalStockInfo(null)}
        >
          <div 
            className="bg-white/70 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] relative text-center border border-white/60 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setModalStockInfo(null)} 
              className="absolute top-5 right-5 text-gray-500 hover:text-black bg-white/40 hover:bg-white/70 backdrop-blur-md rounded-full p-2 transition-all shadow-xs"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>

            <div className="w-20 h-20 bg-white/50 backdrop-blur-md border border-white/70 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Coffee size={36} className="text-coffee-800 drop-shadow-xs" />
            </div>

            <h3 className="text-2xl font-bold text-coffee-950 mb-3 font-display tracking-tight">
              Disponibilidad Máxima
            </h3>

            <p className="text-coffee-800 text-sm leading-relaxed mb-8 px-1">
              Lo sentimos, solo tenemos <strong className="text-coffee-950 font-extrabold">{modalStockInfo.stock} {modalStockInfo.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}</strong> en stock para <span className="font-bold text-coffee-950">"{modalStockInfo.nombre}"</span>. Lamentamos los inconvenientes.
            </p>

            <button 
              onClick={() => setModalStockInfo(null)}
              className="w-full py-4 bg-[#36221c]/90 hover:bg-black text-white font-bold text-base rounded-2xl backdrop-blur-md transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

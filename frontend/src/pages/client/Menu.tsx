import { useState, useEffect, useMemo } from 'react';
import { ShoppingBag, Search } from 'lucide-react';
import { useCart } from '../../context/CartContext';

/* Interfaz para definir la estructura de los productos */
interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
  categoria: string;
}
interface Promocion {
  id: number;
  nombre: string;
  descripcion: string;
  descuento: string;
  imagen: string;
}

export default function Menu() {
  const [productos, setProductos] = useState<Producto[]>([]);
  
  const [promociones] = useState<Promocion[]>([
  {
    id: 1,
    nombre: 'Latte',
    descripcion: 'Disfruta un 20% de descuento durante toda la semana.',
    descuento: '20% OFF',
    imagen:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600',
  },
  {
    id: 2,
    nombre: 'pastelitos',
    descripcion:
      'Compra cualquier bebida grande y obtén un cup cake al 50% de descuento.',
    descuento: '50% OFF',
    imagen:
      'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600',
  },
  {
    id: 3,
    nombre: 'Happy Hour',
    descripcion:
      'De 3:00 PM a 5:00 PM disfruta un 15% de descuento en bebidas.',
    descuento: '15% OFF',
    imagen:
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600',
  },
]);
  const [categoriaActiva, setCategoriaActiva] = useState<string>('Todos');
  const [busqueda, setBusqueda] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(true);
  const { agregarAlCarrito } = useCart();

const categorias = [
  'Todos',
  'Bebidas Calientes',
  'Bebidas Frías',
  'Postres',
  'Panes',
  'Promociones'
];

  /* Simulación de obtención de datos desde el backend local */
  useEffect(() => {
    const obtenerProductos = async () => {
      const datosMock: Producto[] = [
        { id: 1, nombre: 'Café Moca', descripcion: 'Espresso con chocolate y leche vaporizada.', precio: 35.50, imagen: 'https://images.unsplash.com/photo-1572442388796-11668a67ef90?w=500', categoria: 'Bebidas Calientes' },
        { id: 2, nombre: 'Cappuccino', descripcion: 'Espresso clásico con espuma de leche.', precio: 30.00, imagen: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=500', categoria: 'Bebidas Calientes' },
        { id: 3, nombre: 'Iced Latte', descripcion: 'Latte servido con hielo para refrescar.', precio: 38.00, imagen: 'https://images.unsplash.com/photo-1461023058943-0708e526a72e?w=500', categoria: 'Bebidas Frías' },
        { id: 4, nombre: 'Frappé de Caramelo', descripcion: 'Bebida fría mezclada con caramelo y crema.', precio: 45.00, imagen: 'https://images.unsplash.com/photo-1558911046-63e80df077b9?w=500', categoria: 'Bebidas Frías' },
        { id: 5, nombre: 'Pastel de Chocolate', descripcion: 'Rebanada de pastel de chocolate oscuro.', precio: 40.00, imagen: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500', categoria: 'Postres' },
        { id: 6, nombre: 'Croissant', descripcion: 'Croissant clásico horneado al día.', precio: 25.00, imagen: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500', categoria: 'Panes' },
      ];
      
      setTimeout(() => {
        setProductos(datosMock);
        setCargando(false);
      }, 500);
    };

    obtenerProductos();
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
        {/* Overlay mucho más claro para que la imagen de fondo se aprecie bien donde no hay contenido */}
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

      <div className="relative h-64 overflow-hidden">

        <img
          src={promo.imagen}
          alt={promo.nombre}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />

        <div className="absolute top-4 right-4 bg-coffee-900 text-white px-4 py-2 rounded-full font-bold shadow-lg">
          {promo.descuento}
        </div>

      </div>

      <div className="p-6 flex flex-col flex-grow">

        <h3 className="text-xl font-bold text-coffee-950 font-display mb-3">
          {promo.nombre}
        </h3>

        <p className="text-coffee-700/80 text-sm flex-grow">
          {promo.descripcion}
        </p>

        <button
          className="w-full mt-6 py-3 rounded-xl bg-coffee-900 hover:bg-coffee-800 text-white transition-all"
        >
          Ver Promoción
        </button>

      </div>

    </div>

  ))

) : (



  productosFiltrados.map(producto => (

      <div
        key={producto.id}
        className="bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group border border-white/50 flex flex-col"
      >

        <div className="relative h-64 overflow-hidden">

          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />

          <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300"></div>

        </div>

        <div className="p-6 flex flex-col flex-grow">

          <div className="flex justify-between items-start mb-3">

            <h3 className="text-xl font-bold text-coffee-950 font-display">
              {producto.nombre}
            </h3>

            <span className="text-lg font-bold text-coffee-700 bg-coffee-50 px-3 py-1 rounded-full">
              Q{producto.precio.toFixed(2)}
            </span>

          </div>

          <p className="text-coffee-700/80 text-sm mb-6 flex-grow">
            {producto.descripcion}
          </p>

          <button
            onClick={() =>
              agregarAlCarrito({
                ...producto,
                cantidad: 1,
              })
            }
            className="w-full py-3 px-4 rounded-xl font-medium transition-all duration-300 bg-coffee-900 text-white hover:bg-coffee-800 flex justify-center items-center gap-2 shadow-md hover:shadow-lg active:scale-95"
          >
            <ShoppingBag size={18} />
            Agregar al Carrito
          </button>

        </div>

      </div>

  ))

)}
                {categoriaActiva !== "Promociones" && productosFiltrados.length === 0 &&  (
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
    </div>
  );
}

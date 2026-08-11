import { useState, useEffect } from 'react';
import { Truck, CheckCircle, PackageSearch, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function MisPedidos() {
  const [pedidosActivos, setPedidosActivos] = useState<any[]>([]);
  const [pedidosEntregados, setPedidosEntregados] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  
  useEffect(() => {
    let intervalo: any;
    
    const fetchPedidos = async () => {
      try {
        const res = await api.get('/pedidos');
        const activos = res.data.filter((p: any) => ['Pendiente', 'En preparación', 'En camino'].includes(p.estado));
        const entregados = res.data.filter((p: any) => !['Pendiente', 'En preparación', 'En camino'].includes(p.estado));
        
        setPedidosActivos(activos);
        setPedidosEntregados(entregados);
      } catch (err) {
        console.error("Error al obtener el historial de pedidos:", err);
      } finally {
        setCargando(false);
      }
    };
    
    fetchPedidos();
    intervalo = setInterval(fetchPedidos, 5000); // Polling cada 5 segundos
    
    return () => clearInterval(intervalo);
  }, []);

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-GT', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' });
  };

  if (cargando) {
    return (
      <div className="flex-grow flex items-center justify-center bg-cream min-h-screen">
        <Loader2 className="animate-spin text-coffee-500" size={64} />
      </div>
    );
  }

  return (
    <div className="flex-grow bg-cream py-16 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-4xl mx-auto z-10 relative">
        <div className="text-center animate-fade-in mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-coffee-950 mb-4 tracking-tight">
            Mis Pedidos
          </h1>
          <p className="text-coffee-600 text-lg font-medium">Revisa el estado de tus compras y tu historial.</p>
        </div>

        {/* Sección: Pedidos en Proceso */}
        <div className="mb-12 animate-slide-up">
          <h2 className="text-xl font-bold text-coffee-900 mb-6 flex items-center gap-2 border-b border-coffee-200 pb-3">
            <Truck size={24} className="text-coffee-600" strokeWidth={1.5} /> 
            Pedidos en Proceso
          </h2>
          
          {pedidosActivos.length > 0 ? (
            <div className="space-y-4">
              {pedidosActivos.map(pedido => (
                <div key={pedido.id} className="bg-white/40 backdrop-blur-md rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div className="p-4 bg-white rounded-full text-coffee-500 shadow-sm border border-coffee-100/50">
                      <Clock size={28} strokeWidth={1.5} />
                    </div>
                    <div>
                      <span className="text-xs text-coffee-500 uppercase tracking-widest font-bold">Orden #{pedido.id}</span>
                      <h3 className="text-xl font-bold text-coffee-950 mb-1">{pedido.estado}</h3>
                      <p className="text-coffee-600 text-sm font-medium">{formatearFecha(pedido.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-8">
                    <div className="text-right">
                      <p className="text-xs text-coffee-500 uppercase tracking-wider font-bold">Total</p>
                      <p className="text-2xl font-bold text-coffee-950 font-display">Q{Number(pedido.total).toFixed(2)}</p>
                    </div>
                    <button className="text-coffee-400 hover:text-coffee-900 transition-colors hidden sm:block p-2">
                      <ChevronRight size={24} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-10 text-center shadow-sm">
              <PackageSearch size={48} className="mx-auto text-coffee-300 mb-4" strokeWidth={1} />
              <p className="text-coffee-700 font-medium text-lg">No tienes pedidos en proceso actualmente.</p>
              <Link to="/menu" className="text-coffee-900 font-bold mt-4 inline-flex items-center border-b-2 border-coffee-900 pb-1 hover:text-coffee-700 hover:border-coffee-700 transition-colors">
                Hacer un pedido
              </Link>
            </div>
          )}
        </div>

        {/* Sección: Historial (Entregados) */}
        <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-xl font-bold text-coffee-900 mb-6 flex items-center gap-2 border-b border-coffee-200 pb-3">
            <CheckCircle size={24} className="text-coffee-600" strokeWidth={1.5} /> 
            Historial de Entregas
          </h2>
          
          {pedidosEntregados.length > 0 ? (
            <div className="space-y-4">
              {pedidosEntregados.map(pedido => (
                <div key={pedido.id} className={`bg-white/40 backdrop-blur-sm rounded-3xl shadow-sm border border-white/60 p-6 flex flex-col md:flex-row items-center justify-between gap-4 transition-all duration-300 ${pedido.estado === 'Cancelado' ? 'opacity-60' : 'hover:bg-white/60'}`}>
                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div>
                      <span className="text-xs text-coffee-500 uppercase tracking-widest font-bold">Orden #{pedido.id}</span>
                      <h3 className={`text-lg font-bold ${pedido.estado === 'Cancelado' ? 'text-red-700' : 'text-coffee-900'}`}>{pedido.estado}</h3>
                      <p className="text-coffee-600 text-sm font-medium">{formatearFecha(pedido.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-8">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-coffee-950 font-display">Q{Number(pedido.total).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white/40 backdrop-blur-md border border-white/60 rounded-3xl p-10 text-center shadow-sm">
              <p className="text-coffee-600 font-medium">Aún no tienes un historial de pedidos.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

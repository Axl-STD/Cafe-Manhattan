import { useState, useEffect } from 'react';
import { Eye, AlertCircle, Clock, CheckCircle2, Truck, XCircle, Package, Search } from 'lucide-react';
import api from '../../api/axios';

interface Pedido {
  id: number;
  subtotal: number;
  descuento: number;
  total: number;
  metodo_pago: string;
  estado: string;
  created_at: string;
  cliente: string;
}

interface DetalleItem {
  cantidad: number;
  precio_unitario: number;
  nombre: string;
}

interface PedidoDetalleCompleto extends Pedido {
  email: string;
  direccion: string;
  detalle: DetalleItem[];
}

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  
  const [modalAbierto, setModalAbierto] = useState(false);
  const [pedidoDetalle, setPedidoDetalle] = useState<PedidoDetalleCompleto | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [actualizando, setActualizando] = useState(false);

  useEffect(() => {
    cargarPedidos();
  }, []);

  const cargarPedidos = async () => {
    try {
      setCargando(true);
      const respuesta = await api.get('/admin/pedidos');
      setPedidos(respuesta.data);
    } catch (err) {
      setError('Error al cargar la lista de pedidos.');
    } finally {
      setCargando(false);
    }
  };

  const verDetalle = async (id: number) => {
    try {
      setCargandoDetalle(true);
      setModalAbierto(true);
      const respuesta = await api.get(`/admin/pedidos/${id}`);
      setPedidoDetalle(respuesta.data);
    } catch (err) {
      alert('Error al cargar detalle del pedido');
      setModalAbierto(false);
    } finally {
      setCargandoDetalle(false);
    }
  };

  const cambiarEstado = async (id: number, nuevoEstado: string) => {
    if (!window.confirm(`¿Cambiar estado del pedido #${id} a ${nuevoEstado}?`)) return;
    try {
      setActualizando(true);
      await api.put(`/admin/pedidos/${id}/estado`, { estado: nuevoEstado });
      await cargarPedidos();
      if (pedidoDetalle && pedidoDetalle.id === id) {
        setPedidoDetalle({ ...pedidoDetalle, estado: nuevoEstado });
      }
    } catch (err) {
      alert('Error al cambiar el estado del pedido');
    } finally {
      setActualizando(false);
    }
  };

  const getEstadoBadge = (estado: string) => {
    switch(estado) {
      case 'Pendiente': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock size={12}/> Pendiente</span>;
      case 'En preparación': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"><Package size={12}/> En preparación</span>;
      case 'En camino': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800"><Truck size={12}/> En camino</span>;
      case 'Entregado': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle2 size={12}/> Entregado</span>;
      case 'Cancelado': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"><XCircle size={12}/> Cancelado</span>;
      default: return <span>{estado}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Pedidos</h1>
          <p className="text-sm text-gray-500 mt-1">Supervisa y actualiza el estado de las órdenes.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar por cliente o ID..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-coffee-500 focus:border-coffee-500 sm:text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {cargando ? (
            <div className="text-center py-10 text-gray-500">Cargando pedidos...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Pedido ID</th>
                  <th className="px-6 py-4 font-medium">Fecha</th>
                  <th className="px-6 py-4 font-medium">Cliente</th>
                  <th className="px-6 py-4 font-medium">Total</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {pedidos.map((pedido) => (
                  <tr key={pedido.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-coffee-900">#{pedido.id}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(pedido.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{pedido.cliente}</td>
                    <td className="px-6 py-4 font-bold text-coffee-700">Q{Number(pedido.total).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      {getEstadoBadge(pedido.estado)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <select 
                          className="text-xs border border-gray-300 rounded-md py-1 px-2 focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                          value={pedido.estado}
                          onChange={(e) => cambiarEstado(pedido.id, e.target.value)}
                          disabled={actualizando}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="En preparación">En preparación</option>
                          <option value="En camino">En camino</option>
                          <option value="Entregado">Entregado</option>
                          <option value="Cancelado">Cancelado</option>
                        </select>
                        <button 
                          onClick={() => verDetalle(pedido.id)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200" 
                          title="Ver detalle"
                        >
                          <Eye size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pedidos.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-500">
                      No hay pedidos registrados en el sistema.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Detalles */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-slide-up max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                Detalle del Pedido #{pedidoDetalle?.id}
              </h2>
              <button onClick={() => setModalAbierto(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              {cargandoDetalle ? (
                <div className="text-center py-10">Cargando detalles...</div>
              ) : pedidoDetalle ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{pedidoDetalle.cliente}</h3>
                      <p className="text-sm text-gray-500">{pedidoDetalle.email}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        <span className="font-semibold">Dirección:</span> {pedidoDetalle.direccion || 'Recoger en tienda'}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="mb-2">{getEstadoBadge(pedidoDetalle.estado)}</div>
                      <p className="text-sm text-gray-500">{new Date(pedidoDetalle.created_at).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="border border-gray-100 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 font-medium text-gray-500">Producto</th>
                          <th className="px-4 py-3 font-medium text-gray-500 text-center">Cant.</th>
                          <th className="px-4 py-3 font-medium text-gray-500 text-right">Precio</th>
                          <th className="px-4 py-3 font-medium text-gray-500 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {pedidoDetalle.detalle.map((item, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-3 text-gray-900 font-medium">{item.nombre}</td>
                            <td className="px-4 py-3 text-center text-gray-500">{item.cantidad}</td>
                            <td className="px-4 py-3 text-right text-gray-500">Q{Number(item.precio_unitario).toFixed(2)}</td>
                            <td className="px-4 py-3 text-right font-medium text-gray-900">
                              Q{(Number(item.precio_unitario) * item.cantidad).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-gray-50">
                        <tr>
                          <td colSpan={3} className="px-4 py-3 text-right font-medium text-gray-500">Subtotal</td>
                          <td className="px-4 py-3 text-right font-medium text-gray-900">Q{Number(pedidoDetalle.subtotal).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="px-4 py-2 text-right font-medium text-green-600">Descuento (Puntos)</td>
                          <td className="px-4 py-2 text-right font-medium text-green-600">-Q{Number(pedidoDetalle.descuento).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td colSpan={3} className="px-4 py-4 text-right font-bold text-gray-900 text-lg">Total a Pagar</td>
                          <td className="px-4 py-4 text-right font-bold text-coffee-700 text-lg">Q{Number(pedidoDetalle.total).toFixed(2)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                    <button onClick={() => setModalAbierto(false)} className="btn-outline px-6">
                      Cerrar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 text-red-500">Error al cargar datos</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, Image as ImageIcon, AlertCircle, X, Upload } from 'lucide-react';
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

export default function Productos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productoActual, setProductoActual] = useState<Partial<Producto> | null>(null);
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [resProd, resCat] = await Promise.all([
        api.get('/admin/productos'),
        api.get('/admin/categorias')
      ]);
      setProductos(resProd.data);
      setCategorias(resCat.data);
    } catch (err: any) {
    setError(
        err.response?.data?.error ??
        "Error inesperado."
    );
} finally {
      setCargando(false);
    }
  };

  const abrirModal = (producto?: Producto) => {
    if (producto) {
      setProductoActual(producto);
    } else {
      setProductoActual({
        nombre: '',
        descripcion: '',
        precio: 0,
        categoria_id: categorias.length > 0 ? categorias[0].id : 0,
        disponible: true,
        imagen_url: ''
      });
    }
    setArchivoImagen(null);
    setIsModalOpen(true);
  };

  const cerrarModal = () => {
    setIsModalOpen(false);
    setProductoActual(null);
    setArchivoImagen(null);
  };

  const subirImagenCloudinary = async (file: File) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    
    if (!cloudName || !uploadPreset || cloudName === 'tu_cloud_name') {
      throw new Error('Cloudinary no está configurado en el archivo .env');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Error al subir imagen');
    return data.secure_url;
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productoActual) return;
    
    try {
      setGuardando(true);
      setError('');
      
      let imagen_url = productoActual.imagen_url;

      if (archivoImagen) {
        imagen_url = await subirImagenCloudinary(archivoImagen);
      }

      const payload = {
        ...productoActual,
        imagen_url,
      };

      if (productoActual.id) {
        await api.put(`/admin/productos/${productoActual.id}`, payload);
      } else {
        await api.post('/admin/productos', payload);
      }

      await cargarDatos();
      cerrarModal();
    } catch (err: any) {
      setError(err.message || 'Error al guardar el producto');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarProducto = async (id: number) => {
    if (!window.confirm('¿Estás seguro de desactivar este producto?')) return;
    try {
      await api.delete(`/admin/productos/${id}`);
      cargarDatos();
    } catch (err: any) {
    setError(
        err.response?.data?.error ??
        "Error inesperado."
    );
}
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Productos</h1>
          <p className="text-sm text-gray-500 mt-1">Administra tu menú, precios y disponibilidad.</p>
        </div>
        <button onClick={() => abrirModal()} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          <span>Nuevo Producto</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Tabla omitida por brevedad en este snippet para enfocarnos en el modal, 
            pero la mantenemos intacta usando la original */}
        <div className="overflow-x-auto">
          {cargando ? (
            <div className="text-center py-10 text-gray-500">Cargando productos...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Producto</th>
                  <th className="px-6 py-4 font-medium">Categoría</th>
                  <th className="px-6 py-4 font-medium text-right">Precio</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {productos.map((prod) => (
                  <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {prod.imagen_url ? (
                          <img src={prod.imagen_url} alt={prod.nombre} className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                            <ImageIcon size={20} />
                          </div>
                        )}
                        <span className="font-medium text-gray-900">{prod.nombre}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{prod.categoria || 'Sin Categoría'}</td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">Q{Number(prod.precio).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        prod.disponible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {prod.disponible ? 'Activo' : 'Desactivado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => abrirModal(prod)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => eliminarProducto(prod.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Desactivar">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && productoActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {productoActual.id ? 'Editar Producto' : 'Nuevo Producto'}
              </h2>
              <button onClick={cerrarModal} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={guardarProducto} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input 
                  type="text" required
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                  value={productoActual.nombre}
                  onChange={e => setProductoActual({...productoActual, nombre: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea 
                  rows={3} required
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none resize-none"
                  value={productoActual.descripcion}
                  onChange={e => setProductoActual({...productoActual, descripcion: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precio (Q)</label>
                  <input 
                    type="number" step="0.01" required min="0"
                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                    value={productoActual.precio}
                    onChange={e => setProductoActual({...productoActual, precio: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                  <select 
                    required
                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                    value={productoActual.categoria_id}
                    onChange={e => setProductoActual({...productoActual, categoria_id: parseInt(e.target.value)})}
                  >
                    <option value="">Selecciona...</option>
                    {categorias.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Imagen (Cloudinary)</label>
                <div className="flex items-center gap-4">
                  {(archivoImagen || productoActual.imagen_url) ? (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                      <img 
                        src={archivoImagen ? URL.createObjectURL(archivoImagen) : productoActual.imagen_url} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                      <ImageIcon size={24} />
                    </div>
                  )}
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={e => e.target.files && setArchivoImagen(e.target.files[0])}
                      className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-coffee-50 file:text-coffee-700 hover:file:bg-coffee-100"
                    />
                    <p className="text-xs text-gray-400 mt-2">La imagen se subirá a Cloudinary automáticamente.</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="disponible"
                  checked={productoActual.disponible}
                  onChange={e => setProductoActual({...productoActual, disponible: e.target.checked})}
                  className="rounded text-coffee-600 focus:ring-coffee-500"
                />
                <label htmlFor="disponible" className="text-sm text-gray-700">Producto disponible para la venta</label>
              </div>

              <div className="pt-6 flex gap-3">
                <button type="button" onClick={cerrarModal} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={guardando} className="flex-1 btn-primary flex justify-center items-center gap-2">
                  {guardando ? 'Guardando...' : (productoActual.id ? 'Actualizar' : 'Crear Producto')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

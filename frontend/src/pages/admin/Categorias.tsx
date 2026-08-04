import { useState, useEffect } from 'react';
import { Plus, Edit2, AlertCircle, X } from 'lucide-react';
import api from '../../api/axios';

interface Categoria {
  id: number;
  nombre: string;
  activo: boolean;
}

export default function Categorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoriaActual, setCategoriaActual] = useState<Partial<Categoria> | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      setCargando(true);
      const respuesta = await api.get('/admin/categorias');
      setCategorias(respuesta.data);
    } catch (err: any) {
      setError('Error al cargar la lista de categorías.');
    } finally {
      setCargando(false);
    }
  };

  const abrirModal = (categoria?: Categoria) => {
    if (categoria) {
      setCategoriaActual(categoria);
    } else {
      setCategoriaActual({ nombre: '', activo: true });
    }
    setIsModalOpen(true);
  };

  const cerrarModal = () => {
    setIsModalOpen(false);
    setCategoriaActual(null);
  };

  const guardarCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoriaActual) return;
    
    try {
      setGuardando(true);
      setError('');

      if (categoriaActual.id) {
        await api.put(`/admin/categorias/${categoriaActual.id}`, categoriaActual);
      } else {
        await api.post('/admin/categorias', categoriaActual);
      }

      await cargarCategorias();
      cerrarModal();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al guardar la categoría');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Categorías</h1>
          <p className="text-sm text-gray-500 mt-1">Administra las secciones del menú.</p>
        </div>
        <button onClick={() => abrirModal()} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          <span>Nueva Categoría</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          {cargando ? (
            <div className="text-center py-10 text-gray-500">Cargando categorías...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">ID</th>
                  <th className="px-6 py-4 font-medium">Nombre</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {categorias.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-500">#{cat.id}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{cat.nombre}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        cat.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {cat.activo ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => abrirModal(cat)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                        <Edit2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {categorias.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-10 text-gray-500">
                      No hay categorías registradas en el sistema.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {isModalOpen && categoriaActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {categoriaActual.id ? 'Editar Categoría' : 'Nueva Categoría'}
              </h2>
              <button onClick={cerrarModal} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={guardarCategoria} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la Categoría</label>
                <input 
                  type="text" required autoFocus
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                  value={categoriaActual.nombre}
                  onChange={(e)=>
{
    setCategoriaActual({
        ...categoriaActual,
        nombre:e.target.value
    });

    setError("");
}}
                />
              </div>

              {categoriaActual.id && (
                <div className="flex items-center gap-2 pt-2">
                  <input 
                    type="checkbox" 
                    id="activo"
                    checked={categoriaActual.activo}
                    onChange={e => setCategoriaActual({...categoriaActual, activo: e.target.checked})}
                    className="rounded text-coffee-600 focus:ring-coffee-500"
                  />
                  <label htmlFor="activo" className="text-sm text-gray-700">Categoría Activa (Visible en menú)</label>
                </div>
              )}

              <div className="pt-6 flex gap-3">
                <button type="button" onClick={cerrarModal} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={guardando} className="flex-1 btn-primary flex justify-center items-center gap-2">
                  {guardando ? 'Guardando...' : (categoriaActual.id ? 'Actualizar' : 'Crear Categoría')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

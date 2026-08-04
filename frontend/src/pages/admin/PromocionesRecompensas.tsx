import { useState, useEffect } from 'react';
import { Gift, Award, Plus, Edit2, Trash2, AlertCircle, X } from 'lucide-react';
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

export default function PromocionesRecompensas() {
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [recompensas, setRecompensas] = useState<Recompensa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [tabActual, setTabActual] = useState<'promociones' | 'recompensas'>('promociones');

  const [modalPromocion, setModalPromocion] = useState(false);
  const [promoActual, setPromoActual] = useState<Partial<Promocion> | null>(null);

  const [modalRecompensa, setModalRecompensa] = useState(false);
  const [recompensaActual, setRecompensaActual] = useState<Partial<Recompensa> | null>(null);

  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, [tabActual]);

  const cargarDatos = async () => {
  try {
    setCargando(true);

    if (tabActual === "promociones") {

      const res = await api.get("/admin/promociones");


      setPromociones(res.data);

    } else {

      const res = await api.get("/admin/recompensas");


      setRecompensas(res.data);

    }

  } catch (err: any) {
  setError(
    err.response?.data?.error ||
    "No fue posible cargar la información."
  );
} finally {
    setCargando(false);
  }
};

  const guardarPromocion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoActual) return;
    try {
      setGuardando(true);
      if (promoActual.id) {
        await api.put(`/admin/promociones/${promoActual.id}`, promoActual);
      } else {
        await api.post('/admin/promociones', promoActual);
      }
      await cargarDatos();
      setModalPromocion(false);
    } catch (err: any) {
      setError(
  err.response?.data?.error ||
  "Error al guardar la promoción."
);
    } finally {
      setGuardando(false);
    }
  };

  const guardarRecompensa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recompensaActual) return;
    try {
      setGuardando(true);
      if (recompensaActual.id) {
        await api.put(`/admin/recompensas/${recompensaActual.id}`, recompensaActual);
      } else {
        await api.post('/admin/recompensas', recompensaActual);
      }
      await cargarDatos();
      setModalRecompensa(false);
    } catch (err: any) {
      setError(
  err.response?.data?.error ||
  "Error al guardar la recompensa."
);
    } finally {
      setGuardando(false);
    }
  };

  const eliminarRecompensa = async (id: number) => {
    if (!window.confirm('¿Eliminar esta recompensa permanentemente?')) return;
    try {
      await api.delete(`/admin/recompensas/${id}`);
      cargarDatos();
    } catch (err) {
      setError("Error al eliminar la recompensa.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promociones y Recompensas</h1>
          <p className="text-sm text-gray-500 mt-1">Fideliza a tus clientes con descuentos y beneficios por puntos.</p>
        </div>
        <button 
          onClick={() => {
            if (tabActual === 'promociones') {
              setPromoActual({ nombre: '', descripcion: '', descuento_porcentaje: 0, fecha_inicio: '', fecha_fin: '', activo: true });
              setModalPromocion(true);
            } else {
              setRecompensaActual({ nombre: '', descripcion: '', puntos_requeridos: 0, activo: true });
              setModalRecompensa(true);
            }
          }} 
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          <span>{tabActual === 'promociones' ? 'Nueva Promoción' : 'Nueva Recompensa'}</span>
        </button>
      </div>

      <div className="flex border-b border-gray-200">
        <button
          className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            tabActual === 'promociones' ? 'border-coffee-600 text-coffee-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setTabActual('promociones')}
        >
          <Gift size={18} /> Promociones
        </button>
        <button
          className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            tabActual === 'recompensas' ? 'border-coffee-600 text-coffee-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setTabActual('recompensas')}
        >
          <Award size={18} /> Recompensas por Puntos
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
            <div className="text-center py-10 text-gray-500">Cargando datos...</div>
          ) : tabActual === 'promociones' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Promoción</th>
                  <th className="px-6 py-4 font-medium">Descuento</th>
                  <th className="px-6 py-4 font-medium">Vigencia</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {promociones.map((promo) => (
                  <tr key={promo.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{promo.nombre}</td>
                    <td className="px-6 py-4 font-bold text-coffee-600">{promo.descuento_porcentaje}%</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(promo.fecha_inicio).toLocaleDateString()} - {new Date(promo.fecha_fin).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        promo.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {promo.activo ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => {
                        setPromoActual({
                           ...promo, 
                           fecha_inicio: promo.fecha_inicio.split('T')[0], 
                           fecha_fin: promo.fecha_fin.split('T')[0]
                        });
                        setModalPromocion(true);
                      }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {promociones.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-gray-500">
                      No hay promociones registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Recompensa</th>
                  <th className="px-6 py-4 font-medium">Descripción</th>
                  <th className="px-6 py-4 font-medium text-center">Puntos Requeridos</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {recompensas.map((rec) => (
                  <tr key={rec.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{rec.nombre}</td>
                    <td className="px-6 py-4 text-gray-500 max-w-xs truncate">{rec.descripcion}</td>
                    <td className="px-6 py-4 text-center font-bold text-coffee-600">{rec.puntos_requeridos}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        rec.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {rec.activo ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => {
                          setRecompensaActual(rec);
                          setModalRecompensa(true);
                        }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => eliminarRecompensa(rec.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {recompensas.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-gray-500">
                      No hay recompensas registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Promociones */}
      {modalPromocion && promoActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {promoActual.id ? 'Editar Promoción' : 'Nueva Promoción'}
              </h2>
              <button onClick={() => setModalPromocion(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={guardarPromocion} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input 
                  type="text" required
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                  value={promoActual.nombre}
                  onChange={e => setPromoActual({...promoActual, nombre: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea 
                  rows={2} required
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none resize-none"
                  value={promoActual.descripcion}
                  onChange={e => setPromoActual({...promoActual, descripcion: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descuento (%)</label>
                  <input 
                    type="number" required min="1" max="100"
                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                    value={promoActual.descuento_porcentaje}
                    onChange={e => setPromoActual({...promoActual, descuento_porcentaje: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Inicio</label>
                  <input 
                    type="date" required
                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none text-sm"
                    value={promoActual.fecha_inicio}
                    onChange={e => setPromoActual({...promoActual, fecha_inicio: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Fin</label>
                  <input 
                    type="date" required
                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none text-sm"
                    value={promoActual.fecha_fin}
                    onChange={e => setPromoActual({...promoActual, fecha_fin: e.target.value})}
                  />
                </div>
              </div>

              {promoActual.id && (
                <div className="flex items-center gap-2 pt-2">
                  <input 
                    type="checkbox" id="activoPromo"
                    checked={promoActual.activo}
                    onChange={e => setPromoActual({...promoActual, activo: e.target.checked})}
                    className="rounded text-coffee-600 focus:ring-coffee-500"
                  />
                  <label htmlFor="activoPromo" className="text-sm text-gray-700">Promoción Activa</label>
                </div>
              )}

              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setModalPromocion(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit" disabled={guardando} className="flex-1 btn-primary">
                  {guardando ? 'Guardando...' : 'Guardar Promoción'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Recompensas */}
      {modalRecompensa && recompensaActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {recompensaActual.id ? 'Editar Recompensa' : 'Nueva Recompensa'}
              </h2>
              <button onClick={() => setModalRecompensa(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={guardarRecompensa} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input 
                  type="text" required
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                  value={recompensaActual.nombre}
                  onChange={e => setRecompensaActual({...recompensaActual, nombre: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea 
                  rows={2} required
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none resize-none"
                  value={recompensaActual.descripcion}
                  onChange={e => setRecompensaActual({...recompensaActual, descripcion: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Puntos Requeridos</label>
                <input 
                  type="number" required min="1"
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                  value={recompensaActual.puntos_requeridos}
                  onChange={e => setRecompensaActual({...recompensaActual, puntos_requeridos: parseInt(e.target.value)})}
                />
              </div>

              {recompensaActual.id && (
                <div className="flex items-center gap-2 pt-2">
                  <input 
                    type="checkbox" id="activoRec"
                    checked={recompensaActual.activo}
                    onChange={e => setRecompensaActual({...recompensaActual, activo: e.target.checked})}
                    className="rounded text-coffee-600 focus:ring-coffee-500"
                  />
                  <label htmlFor="activoRec" className="text-sm text-gray-700">Recompensa Activa</label>
                </div>
              )}

              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setModalRecompensa(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit" disabled={guardando} className="flex-1 btn-primary">
                  {guardando ? 'Guardando...' : 'Guardar Recompensa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

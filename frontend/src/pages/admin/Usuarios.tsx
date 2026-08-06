import { useState, useEffect } from 'react';
import { User, ShieldBan, CheckCircle2, AlertCircle, Search, Mail, Phone, Award } from 'lucide-react';
import api from '../../api/axios';

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  rol: string;
  puntos: number;
  activo: boolean;
  created_at: string;
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [actualizando, setActualizando] = useState<number | null>(null);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      const respuesta = await api.get('/admin/usuarios');
      setUsuarios(respuesta.data);
    } catch (err) {
      setError('Error al cargar la lista de clientes.');
    } finally {
      setCargando(false);
    }
  };

  const cambiarEstado = async (id: number, estadoActual: boolean) => {
  const accion = estadoActual ? "desactivar" : "activar";

  if (!window.confirm(`¿Seguro que deseas ${accion} este cliente?`)) {
    return;
  }

  try {
    setActualizando(id);
    setError("");

    await api.put(`/admin/usuarios/${id}/estado`, {
      activo: !estadoActual,
    });

    setUsuarios((prev) =>
      prev.map((usuario) =>
        usuario.id === id
          ? { ...usuario, activo: !estadoActual }
          : usuario
      )
    );

  } catch (err: any) {
    setError(
      err.response?.data?.error ||
      `No fue posible ${accion} el cliente.`
    );
  } finally {
    setActualizando(null);
  }
};

  return (
    <div className="space-y-6 animate-fade-in text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight drop-shadow-md">Clientes Registrados</h1>
          <p className="text-white/60 mt-1">Administra los usuarios de la plataforma y sus puntos.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/30 text-red-200 p-4 rounded-2xl flex items-center gap-3 backdrop-blur-md border border-red-500/30">
          <AlertCircle size={20} className="text-red-400" />
          <p>{error}</p>
        </div>
      )}

      <div className="bg-white/5 backdrop-blur-xl rounded-[2rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={18} className="text-white/40" />
            </div>
            <input
              type="text"
              placeholder="Buscar por nombre o correo..."
              className="block w-full pl-11 pr-4 py-2.5 bg-black/20 border border-white/10 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:bg-black/40 focus:ring-2 focus:ring-coffee-500/50 focus:border-white/20 sm:text-sm transition-all backdrop-blur-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-white/10">
          {cargando ? (
            <div className="text-center py-12 text-white/50 animate-pulse">Cargando clientes...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/20 text-white/50 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Cliente</th>
                  <th className="px-6 py-4 font-semibold">Contacto</th>
                  <th className="px-6 py-4 font-semibold text-center">Puntos</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {usuarios.map((usuario) => (
                  <tr key={usuario.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-coffee-600 to-coffee-400 flex items-center justify-center text-white shadow-lg border border-white/20 group-hover:scale-105 transition-transform">
                          <User size={22} />
                        </div>
                        <div>
                          <p className="font-semibold text-white text-base">{usuario.nombre}</p>
                          <p className="text-xs text-white/50 mt-0.5">
                            Registrado: {new Date(usuario.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-white/70">
                          <Mail size={14} className="text-coffee-400" /> <span>{usuario.email}</span>
                        </div>
                        {usuario.telefono && (
                          <div className="flex items-center gap-2 text-white/70">
                            <Phone size={14} className="text-coffee-400" /> <span>{usuario.telefono}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 font-bold text-coffee-400 bg-coffee-950/50 px-3 py-1 rounded-full border border-coffee-500/30">
                        <Award size={16} /> {usuario.puntos}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                        usuario.activo 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {usuario.activo ? 'Activo' : 'Suspendido'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => cambiarEstado(usuario.id, usuario.activo)}
                        disabled={actualizando === usuario.id}
                        className={`p-2.5 rounded-xl transition-all duration-300 border border-transparent ${
                          usuario.activo 
                            ? 'text-red-400 hover:bg-red-500/20 hover:border-red-500/30' 
                            : 'text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/30'
                        }`}
                        title={usuario.activo ? 'Suspender cliente' : 'Activar cliente'}
                      >
                        {usuario.activo ? <ShieldBan size={20} /> : <CheckCircle2 size={20} />}
                      </button>
                    </td>
                  </tr>
                ))}
                {usuarios.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-white/50">
                      No hay clientes registrados en el sistema.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

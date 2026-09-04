import { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Key, X, CheckCircle, Edit2, Trash2, Save, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

interface ProfileInfoProps {
    abrirModalDirecto?: boolean;
}

export default function ProfileInfo({ abrirModalDirecto }: ProfileInfoProps = {}) {
    const { usuario, actualizarUsuario } = useAuth();
    const [mostrarModal, setMostrarModal] = useState(false);
    const [mostrarModalEditar, setMostrarModalEditar] = useState(false);
    const [passwordActual, setPasswordActual] = useState("");
    const [nuevaPassword, setNuevaPassword] = useState("");
    const [confirmarPassword, setConfirmarPassword] = useState("");

    const [verPasswordActual, setVerPasswordActual] = useState(false);
    const [verNuevaPassword, setVerNuevaPassword] = useState(false);
    const [verConfirmarPassword, setVerConfirmarPassword] = useState(false);
    
    const [editEmail, setEditEmail] = useState("");
    const [editNombre, setEditNombre] = useState("");
    const [editTelefono, setEditTelefono] = useState("");
    const [editDireccion, setEditDireccion] = useState("");
    
    // Tarea 2C.4: Estado para editar dirección existente
    const [direccionEditando, setDireccionEditando] = useState<{ id: number; direccion: string } | null>(null);

    // Estado para modal de confirmación de eliminación de dirección (sin alert del navegador)
    const [dirAEliminar, setDirAEliminar] = useState<{ id: number; direccion: string } | null>(null);
    const [toastMensaje, setToastMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

    const [error, setError] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        if (abrirModalDirecto) {
            setMostrarModalEditar(true);
        }
    }, [abrirModalDirecto]);

    // Solo rellenar campos al ABRIR el modal (evita que se borre lo que escribe el usuario mientras teclea)
    useEffect(() => {
        if (mostrarModalEditar) {
            setEditNombre(usuario?.nombre || "");
            setEditEmail(usuario?.email || "");
            setEditTelefono(usuario?.telefono || "");
            setEditDireccion("");
            setError("");
        }
    }, [mostrarModalEditar]);

    const mostrarToast = (texto: string, tipo: 'exito' | 'error' = 'exito') => {
        setToastMensaje({ texto, tipo });
        setTimeout(() => setToastMensaje(null), 4000);
    };

    const handleEditarPerfil = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setCargando(true);
        try {
            const patchPayload: any = {};
            if (editEmail.trim() && editEmail !== usuario?.email) patchPayload.email = editEmail.trim();
            if (editTelefono !== usuario?.telefono) patchPayload.telefono = editTelefono || null;
            if (editNombre.trim() && editNombre !== usuario?.nombre) patchPayload.nombre = editNombre.trim();

            if (Object.keys(patchPayload).length > 0) {
                const res = await api.patch('/cliente/perfil', patchPayload);
                actualizarUsuario({ 
                    nombre: res.data.nombre ?? editNombre, 
                    email: res.data.email ?? editEmail, 
                    telefono: res.data.telefono ?? editTelefono 
                });
            }
            
            // Agregar nueva dirección si no está vacía
            if (editDireccion.trim()) {
                const res = await api.post('/cliente/direcciones', { direccion: editDireccion.trim(), es_principal: false });
                const currentDirs = usuario?.direcciones || [];
                actualizarUsuario({ direcciones: [...currentDirs, res.data] });
            }
            
            setExito(true);
            mostrarToast("¡Perfil actualizado con éxito!", "exito");
            setTimeout(() => {
                setMostrarModalEditar(false);
                setExito(false);
            }, 1500);
        } catch (err: any) {
            setError(err.response?.data?.error || "Error al actualizar perfil");
        } finally {
            setCargando(false);
        }
    };

    // Editar dirección existente
    const handleGuardarDireccionEditada = async (id: number, nuevaDirStr: string) => {
        if (!nuevaDirStr.trim()) return;
        try {
            const res = await api.put(`/cliente/direcciones/${id}`, { direccion: nuevaDirStr.trim() });
            const currentDirs = (usuario?.direcciones || []).map((d: any) => d.id === id ? { ...d, direccion: res.data.direccion } : d);
            actualizarUsuario({ direcciones: currentDirs });
            setDireccionEditando(null);
            mostrarToast("Dirección actualizada", "exito");
        } catch (err: any) {
            mostrarToast(err.response?.data?.error || "Error al actualizar dirección", "error");
        }
    };

    // Desactivar / Eliminar dirección (Soft Delete)
    const handleConfirmarEliminarDireccion = async () => {
        if (!dirAEliminar) return;
        try {
            await api.delete(`/cliente/direcciones/${dirAEliminar.id}`);
            const currentDirs = (usuario?.direcciones || []).filter((d: any) => d.id !== dirAEliminar.id);
            actualizarUsuario({ direcciones: currentDirs });
            setDirAEliminar(null);
            mostrarToast("Dirección eliminada correctamente", "exito");
        } catch (err: any) {
            setDirAEliminar(null);
            mostrarToast(err.response?.data?.error || "No se pudo eliminar la dirección", "error");
        }
    };

    const handleCambiarPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (nuevaPassword !== confirmarPassword) {
            setError("Las contraseñas nuevas no coinciden.");
            return;
        }

        if (nuevaPassword.length < 6) {
            setError("La nueva contraseña debe tener al menos 6 caracteres.");
            return;
        }

        setCargando(true);
        try {
            await api.patch('/cliente/perfil/password', {
                passwordActual,
                nuevaPassword
            });
            setExito(true);
            mostrarToast("¡Contraseña actualizada con éxito!", "exito");
            setTimeout(() => {
                setMostrarModal(false);
                setExito(false);
                setPasswordActual("");
                setNuevaPassword("");
                setConfirmarPassword("");
            }, 1500);
        } catch (err: any) {
            setError(err.response?.data?.error || "Error al cambiar la contraseña");
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 sm:p-10 mt-8 relative text-[#382320] animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#382320] font-display tracking-tight">
                    Información Personal & Configuración
                </h2>
                <div className="flex items-center gap-3 flex-shrink-0 flex-wrap sm:flex-nowrap">
                    <button 
                        onClick={() => setMostrarModalEditar(true)}
                        className="flex items-center gap-2 bg-[#4e362e] hover:bg-[#382320] text-white font-bold px-6 py-3 rounded-2xl transition-all text-sm cursor-pointer shadow-sm whitespace-nowrap active:scale-95"
                    >
                        <Edit2 size={16} />
                        Editar Perfil
                    </button>
                    <button 
                        onClick={() => {
                            setError("");
                            setExito(false);
                            setPasswordActual("");
                            setNuevaPassword("");
                            setConfirmarPassword("");
                            setMostrarModal(true);
                        }}
                        className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200 text-[#382320] border border-stone-200/80 px-6 py-3 rounded-2xl transition-all text-sm font-bold cursor-pointer shadow-2xs whitespace-nowrap active:scale-95"
                    >
                        <Key size={16} />
                        Contraseña
                    </button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="flex gap-4 items-start bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                    <div className="p-3 bg-[#8c6756]/15 rounded-xl text-[#8c6756]">
                        <Mail size={20} />
                    </div>
                    <div>
                        <p className="text-stone-500 text-xs font-bold uppercase tracking-wider">Correo Electrónico</p>
                        <h3 className="text-[#382320] font-bold text-base mt-1">{usuario?.email}</h3>
                    </div>
                </div>

                <div className="flex gap-4 items-start bg-stone-50 p-4 rounded-2xl border border-stone-200/60">
                    <div className="p-3 bg-[#8c6756]/15 rounded-xl text-[#8c6756]">
                        <Phone size={20} />
                    </div>
                    <div>
                        <p className="text-stone-500 text-xs font-bold uppercase tracking-wider">Número Telefónico</p>
                        <h3 className="text-[#382320] font-bold text-base mt-1">{usuario?.telefono || "No registrado"}</h3>
                    </div>
                </div>

                <div className="flex gap-4 items-start bg-stone-50 p-4 rounded-2xl border border-stone-200/60 md:col-span-2">
                    <div className="p-3 bg-[#8c6756]/15 rounded-xl text-[#8c6756]">
                        <MapPin size={20} />
                    </div>
                    <div className="w-full">
                        <p className="text-stone-500 text-xs font-bold uppercase tracking-wider">Direcciones de Entrega Guardadas</p>
                        {usuario?.direcciones && usuario.direcciones.length > 0 ? (
                            <ul className="mt-2 space-y-2">
                                {usuario.direcciones.map((d: any) => (
                                    <li key={d.id} className="text-[#382320] bg-white border border-stone-200 px-4 py-2.5 rounded-xl flex justify-between items-center text-sm font-medium shadow-2xs gap-3">
                                        {direccionEditando && direccionEditando.id === d.id ? (
                                            <div className="flex items-center gap-2 flex-grow">
                                                <input
                                                    type="text"
                                                    value={direccionEditando.direccion}
                                                    onChange={(e) => setDireccionEditando({ id: d.id, direccion: e.target.value })}
                                                    className="flex-grow bg-stone-50 border border-stone-300 rounded-lg px-3 py-1 text-xs text-[#382320] font-medium"
                                                />
                                                <button
                                                    onClick={() => handleGuardarDireccionEditada(d.id, direccionEditando.direccion)}
                                                    className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                                                    title="Guardar cambios"
                                                >
                                                    <Save size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setDireccionEditando(null)}
                                                    className="p-1.5 bg-stone-200 text-stone-600 rounded-lg hover:bg-stone-300 transition-colors text-xs"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <span className="truncate">{d.direccion}</span>
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    {d.es_principal && <span className="text-[10px] font-black bg-[#382320] text-white border border-[#4e362e] px-2.5 py-0.5 rounded-full uppercase tracking-widest">Principal</span>}
                                                    <button
                                                        onClick={() => setDireccionEditando({ id: d.id, direccion: d.direccion })}
                                                        className="p-1 text-stone-500 hover:text-[#382320] hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                                                        title="Editar dirección"
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => setDirAEliminar({ id: d.id, direccion: d.direccion })}
                                                        className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                                        title="Eliminar dirección"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <h3 className="text-stone-600 font-medium text-sm mt-1">No hay direcciones guardadas aún</h3>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de Cambio de Contraseña Calcado Exactamente de la Captura */}
            {mostrarModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto">
                    <div className="bg-white rounded-[2.5rem] p-8 sm:p-10 max-w-md w-full shadow-2xl relative animate-slide-up border border-slate-100 text-[#382320] my-auto">
                        <button 
                            onClick={() => setMostrarModal(false)} 
                            className="absolute top-6 right-6 text-gray-400 hover:text-gray-700 p-2 rounded-full hover:bg-slate-100 transition-colors"
                        >
                            <X size={22} />
                        </button>

                        <h3 className="text-2xl sm:text-3xl font-extrabold text-[#382320] mb-6 font-display flex items-center gap-3 tracking-tight">
                            <Key className="text-[#8c6756]" size={28} /> Cambiar Contraseña
                        </h3>

                        {exito ? (
                            <div className="text-center py-8 animate-fade-in">
                                <CheckCircle size={64} className="text-green-600 mx-auto mb-4" />
                                <h4 className="text-xl font-extrabold text-[#382320]">¡Contraseña Actualizada!</h4>
                                <p className="text-stone-600 mt-2 font-medium">Tu contraseña ha sido cambiada exitosamente.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleCambiarPassword} className="space-y-4">
                                {error && (
                                    <div className="bg-red-50 text-red-600 p-3 rounded-2xl text-sm font-medium border border-red-200">
                                        {error}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Contraseña Actual</label>
                                    <div className="relative">
                                        <input 
                                            type={verPasswordActual ? "text" : "password"} 
                                            required 
                                            value={passwordActual}
                                            onChange={(e) => setPasswordActual(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 pr-12 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                        />
                                        <button 
                                            type="button"
                                            onClick={() => setVerPasswordActual(!verPasswordActual)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#382320] transition-colors p-1"
                                            aria-label="Ver contraseña"
                                        >
                                            {verPasswordActual ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Nueva Contraseña</label>
                                    <div className="relative">
                                        <input 
                                            type={verNuevaPassword ? "text" : "password"} 
                                            required 
                                            value={nuevaPassword}
                                            onChange={(e) => setNuevaPassword(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 pr-12 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                        />
                                        <button 
                                            type="button"
                                            onClick={() => setVerNuevaPassword(!verNuevaPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#382320] transition-colors p-1"
                                            aria-label="Ver nueva contraseña"
                                        >
                                            {verNuevaPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Confirmar Nueva Contraseña</label>
                                    <div className="relative">
                                        <input 
                                            type={verConfirmarPassword ? "text" : "password"} 
                                            required 
                                            value={confirmarPassword}
                                            onChange={(e) => setConfirmarPassword(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 pr-12 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                        />
                                        <button 
                                            type="button"
                                            onClick={() => setVerConfirmarPassword(!verConfirmarPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#382320] transition-colors p-1"
                                            aria-label="Ver confirmación de contraseña"
                                        >
                                            {verConfirmarPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <button 
                                    type="submit" 
                                    disabled={cargando}
                                    className={`w-full bg-[#4e362e] hover:bg-[#382320] text-white font-bold py-4 rounded-2xl text-base shadow-lg transition-all active:scale-95 cursor-pointer mt-6 ${cargando ? 'opacity-70 cursor-wait' : ''}`}
                                >
                                    {cargando ? 'Actualizando...' : 'Actualizar Contraseña'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Modal de Editar Perfil Calcado Exactamente */}
            {mostrarModalEditar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in overflow-y-auto">
                    <div className="bg-white rounded-[2.5rem] p-8 sm:p-10 max-w-md w-full shadow-2xl relative animate-slide-up border border-slate-100 text-[#382320] my-auto">
                        <button 
                            onClick={() => setMostrarModalEditar(false)} 
                            className="absolute top-6 right-6 text-gray-400 hover:text-gray-700 p-2 rounded-full hover:bg-slate-100 transition-colors"
                        >
                            <X size={22} />
                        </button>

                        <h3 className="text-2xl sm:text-3xl font-extrabold text-[#382320] mb-6 font-display flex items-center gap-3 tracking-tight">
                            <Edit2 className="text-[#8c6756]" size={28} /> Editar Perfil
                        </h3>

                        {exito ? (
                            <div className="text-center py-8 animate-fade-in">
                                <CheckCircle size={64} className="text-green-600 mx-auto mb-4" />
                                <h4 className="text-xl font-extrabold text-[#382320]">¡Perfil Actualizado!</h4>
                            </div>
                        ) : (
                            <form onSubmit={handleEditarPerfil} className="space-y-4">
                                {error && (
                                    <div className="bg-red-50 text-red-600 p-3 rounded-2xl text-sm font-medium border border-red-200">
                                        {error}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Nombre Completo</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={editNombre}
                                        onChange={(e) => setEditNombre(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Correo Electrónico</label>
                                    <input 
                                        type="email" 
                                        required
                                        value={editEmail}
                                        onChange={(e) => setEditEmail(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Teléfono</label>
                                    <input 
                                        type="tel" 
                                        maxLength={8}
                                        value={editTelefono}
                                        onChange={(e) => setEditTelefono(e.target.value.replace(/\D/g, ''))}
                                        className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Agregar Nueva Dirección</label>
                                    <input 
                                        type="text" 
                                        value={editDireccion}
                                        onChange={(e) => setEditDireccion(e.target.value)}
                                        placeholder="Ej. Mi Casa, 5ta calle..."
                                        className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium placeholder-gray-400" 
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    disabled={cargando}
                                    className={`w-full bg-[#4e362e] hover:bg-[#382320] text-white font-bold py-4 rounded-2xl text-base shadow-lg transition-all active:scale-95 cursor-pointer mt-6 ${cargando ? 'opacity-70 cursor-wait' : ''}`}
                                >
                                    {cargando ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {/* Modal de confirmación para eliminar dirección (estilo Manhattan sin popup nativo) */}
            {dirAEliminar && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
                    onClick={() => setDirAEliminar(null)}
                >
                    <div 
                        className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl text-center border border-slate-100 animate-slide-up text-[#382320]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-600 mx-auto mb-4 border border-red-100">
                            <Trash2 size={28} />
                        </div>
                        <h3 className="text-xl font-extrabold font-display mb-2 text-[#382320]">¿Eliminar Dirección?</h3>
                        <p className="text-stone-500 text-xs font-medium mb-6">
                            ¿Estás seguro que deseas eliminar <strong className="text-[#382320]">"{dirAEliminar.direccion}"</strong> de tus direcciones guardadas?
                        </p>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setDirAEliminar(null)}
                                className="flex-1 py-3 rounded-xl border border-stone-200 text-stone-600 font-bold text-xs hover:bg-stone-50 transition-colors cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmarEliminarDireccion}
                                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast flotante de notificación elegante */}
            {toastMensaje && (
                <div className={`fixed bottom-6 right-6 z-[110] px-6 py-3.5 rounded-2xl shadow-2xl text-white font-bold text-xs flex items-center gap-3 animate-slide-up ${
                    toastMensaje.tipo === 'exito' ? 'bg-[#382320] border border-[#4e362e]' : 'bg-red-600 border border-red-700'
                }`}>
                    <span>{toastMensaje.tipo === 'exito' ? '✅' : '⚠️'} {toastMensaje.texto}</span>
                </div>
            )}
        </div>
    );
}
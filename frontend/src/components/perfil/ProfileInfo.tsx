import { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Key, X, CheckCircle, Edit2 } from "lucide-react";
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
    
    const [editNombre, setEditNombre] = useState("");
    const [editTelefono, setEditTelefono] = useState("");
    const [editDireccion, setEditDireccion] = useState("");
    
    const [error, setError] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        if (abrirModalDirecto) {
            setMostrarModalEditar(true);
        }
    }, [abrirModalDirecto]);

    useEffect(() => {
        if (mostrarModalEditar && usuario) {
            setEditNombre(usuario.nombre || "");
            setEditTelefono(usuario.telefono || "");
            setEditDireccion(""); // Reseteamos la dirección para forzar a que escriba una nueva
        }
    }, [mostrarModalEditar, usuario]);

    const handleEditarPerfil = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setCargando(true);
        try {
            const payload: any = {};
            if (editNombre.trim() && editNombre !== usuario?.nombre) {
                payload.nombre = editNombre.trim();
            }
            if (editTelefono !== usuario?.telefono) {
                payload.telefono = editTelefono || null;
            }
            if (Object.keys(payload).length > 0) {
                const res = await api.put('/cliente/perfil', payload);
                actualizarUsuario({ nombre: res.data.nombre, telefono: res.data.telefono });
            }
            
            // Add new address if not empty
            if (editDireccion.trim()) {
                const res = await api.post('/cliente/direcciones', { direccion: editDireccion, es_principal: false });
                const currentDirs = usuario?.direcciones || [];
                actualizarUsuario({ direcciones: [res.data, ...currentDirs] });
            }
            
            setExito(true);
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

    const handleCambiarPassword = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (nuevaPassword !== confirmarPassword) {
            setError("Las contraseñas nuevas no coinciden.");
            return;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!passwordRegex.test(nuevaPassword)) {
            setError("La nueva contraseña debe contener al menos una mayúscula, una minúscula, un número, un carácter especial y mínimo 8 caracteres.");
            return;
        }

        setCargando(true);

        // Simulación de cambio de contraseña
        setTimeout(() => {
            setCargando(false);
            setExito(true);
            setTimeout(() => {
                setMostrarModal(false);
                setExito(false);
                setPasswordActual("");
                setNuevaPassword("");
                setConfirmarPassword("");
            }, 2000);
        }, 1500);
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
                        onClick={() => setMostrarModal(true)}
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
                                    <li key={d.id} className="text-[#382320] bg-white border border-stone-200 px-4 py-2.5 rounded-xl flex justify-between items-center text-sm font-medium shadow-2xs">
                                        <span>{d.direccion}</span>
                                        {d.es_principal && <span className="text-[10px] font-black bg-[#382320] text-white border border-[#4e362e] px-2.5 py-0.5 rounded-full uppercase tracking-widest">Principal</span>}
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
                                    <input 
                                        type="password" 
                                        required 
                                        value={passwordActual}
                                        onChange={(e) => setPasswordActual(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Nueva Contraseña</label>
                                    <input 
                                        type="password" 
                                        required 
                                        value={nuevaPassword}
                                        onChange={(e) => setNuevaPassword(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-[#382320] mb-1.5">Confirmar Nueva Contraseña</label>
                                    <input 
                                        type="password" 
                                        required 
                                        value={confirmarPassword}
                                        onChange={(e) => setConfirmarPassword(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-[#382320] rounded-2xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:ring-2 focus:ring-[#8c6756]/30 transition-all font-medium" 
                                    />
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
        </div>
    );
}
import { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Key, X, CheckCircle, Edit2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

export default function ProfileInfo() {
    const { usuario, actualizarUsuario } = useAuth();
    const [mostrarModal, setMostrarModal] = useState(false);
    const [mostrarModalEditar, setMostrarModalEditar] = useState(false);
    const [passwordActual, setPasswordActual] = useState("");
    const [nuevaPassword, setNuevaPassword] = useState("");
    const [confirmarPassword, setConfirmarPassword] = useState("");
    
    const [editTelefono, setEditTelefono] = useState("");
    const [editDireccion, setEditDireccion] = useState("");
    
    const [error, setError] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        if (mostrarModalEditar && usuario) {
            setEditTelefono(usuario.telefono || "");
            setEditDireccion(""); // Reseteamos la dirección para forzar a que escriba una nueva
        }
    }, [mostrarModalEditar, usuario]);

    const handleEditarPerfil = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setCargando(true);
        try {
            // Update phone if changed
            if (editTelefono !== usuario?.telefono) {
                const res = await api.put('/cliente/perfil', { telefono: editTelefono || null });
                actualizarUsuario({ telefono: res.data.telefono });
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
        <div className="bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10 mt-10 relative">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <h2 className="text-3xl font-display font-bold text-white">
                    Información Personal
                </h2>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setMostrarModalEditar(true)}
                        className="flex items-center gap-2 bg-coffee-100 hover:bg-coffee-200 text-coffee-900 px-5 py-2.5 rounded-full transition-colors shadow-md text-sm font-medium"
                    >
                        <Edit2 size={18} />
                        Editar Perfil
                    </button>
                    <button 
                        onClick={() => setMostrarModal(true)}
                        className="flex items-center gap-2 bg-coffee-800 hover:bg-coffee-900 text-white px-5 py-2.5 rounded-full transition-colors shadow-md text-sm font-medium"
                    >
                        <Key size={18} />
                        Contraseña
                    </button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-10">
                <div className="flex gap-5">
                    <Mail className="text-white mt-1"/>
                    <div>
                        <p className="text-white/60 text-sm">Correo</p>
                        <h3 className="text-white text-xl mt-1">{usuario?.email}</h3>
                    </div>
                </div>

                <div className="flex gap-5">
                    <Phone className="text-white mt-1"/>
                    <div>
                        <p className="text-white/60 text-sm">Teléfono</p>
                        <h3 className="text-white text-xl mt-1">{usuario?.telefono || "No registrado"}</h3>
                    </div>
                </div>

                <div className="flex gap-5 md:col-span-2">
                    <MapPin className="text-white mt-1"/>
                    <div className="w-full">
                        <p className="text-white/60 text-sm">Mis Direcciones</p>
                        {usuario?.direcciones && usuario.direcciones.length > 0 ? (
                            <ul className="mt-2 space-y-2">
                                {usuario.direcciones.map((d: any) => (
                                    <li key={d.id} className="text-white bg-white/10 px-4 py-2 rounded-lg flex justify-between items-center text-sm">
                                        <span>{d.direccion}</span>
                                        {d.es_principal && <span className="text-xs font-bold bg-coffee-800 px-2 py-1 rounded-full uppercase tracking-widest text-coffee-100">Principal</span>}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <h3 className="text-white text-xl mt-1">No registrada</h3>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de Cambio de Contraseña */}
            {mostrarModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-slide-up border border-coffee-100">
                        <button onClick={() => setMostrarModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                            <X size={24} />
                        </button>

                        <h3 className="text-2xl font-bold text-coffee-950 mb-6 font-display flex items-center gap-2">
                            <Key className="text-coffee-600" /> Cambiar Contraseña
                        </h3>

                        {exito ? (
                            <div className="text-center py-8 animate-fade-in">
                                <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
                                <h4 className="text-xl font-bold text-coffee-900">¡Contraseña Actualizada!</h4>
                                <p className="text-coffee-600 mt-2">Tu contraseña ha sido cambiada exitosamente.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleCambiarPassword} className="space-y-4">
                                {error && (
                                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-200">
                                        {error}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-bold text-coffee-900 mb-1">Contraseña Actual</label>
                                    <input 
                                        type="password" 
                                        required 
                                        value={passwordActual}
                                        onChange={(e) => setPasswordActual(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-coffee-900 mb-1">Nueva Contraseña</label>
                                    <input 
                                        type="password" 
                                        required 
                                        value={nuevaPassword}
                                        onChange={(e) => setNuevaPassword(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-coffee-900 mb-1">Confirmar Nueva Contraseña</label>
                                    <input 
                                        type="password" 
                                        required 
                                        value={confirmarPassword}
                                        onChange={(e) => setConfirmarPassword(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors" 
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    disabled={cargando}
                                    className={`w-full bg-coffee-800 text-white font-bold py-3.5 rounded-xl hover:bg-coffee-900 transition-colors mt-6 shadow-md ${cargando ? 'opacity-70 cursor-wait' : ''}`}
                                >
                                    {cargando ? 'Actualizando...' : 'Actualizar Contraseña'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
            {/* Modal de Editar Perfil */}
            {mostrarModalEditar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-slide-up border border-coffee-100">
                        <button onClick={() => setMostrarModalEditar(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                            <X size={24} />
                        </button>

                        <h3 className="text-2xl font-bold text-coffee-950 mb-6 font-display flex items-center gap-2">
                            <Edit2 className="text-coffee-600" /> Editar Perfil
                        </h3>

                        {exito ? (
                            <div className="text-center py-8 animate-fade-in">
                                <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
                                <h4 className="text-xl font-bold text-coffee-900">¡Perfil Actualizado!</h4>
                            </div>
                        ) : (
                            <form onSubmit={handleEditarPerfil} className="space-y-4">
                                {error && (
                                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-200">
                                        {error}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-bold text-coffee-900 mb-1">Teléfono</label>
                                    <input 
                                        type="tel" 
                                        maxLength={8}
                                        value={editTelefono}
                                        onChange={(e) => setEditTelefono(e.target.value.replace(/\D/g, ''))}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-coffee-900 mb-1">Agregar Nueva Dirección</label>
                                    <input 
                                        type="text" 
                                        value={editDireccion}
                                        onChange={(e) => setEditDireccion(e.target.value)}
                                        placeholder="Ej. Mi Casa, 5ta calle..."
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors" 
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    disabled={cargando}
                                    className={`w-full bg-coffee-800 text-white font-bold py-3.5 rounded-xl hover:bg-coffee-900 transition-colors mt-6 shadow-md ${cargando ? 'opacity-70 cursor-wait' : ''}`}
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
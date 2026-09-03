import ProfileHeader from "../../components/perfil/ProfileHeader";
import ProfileInfo from "../../components/perfil/ProfileInfo";
import ProfileStats from "../../components/perfil/ProfileStats";
import ProfileLevel from "../../components/perfil/ProfileLevel";
import ProfileActivity from "../../components/perfil/ProfileActivity";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ShoppingBag, Coffee, Sliders, MapPin, Award, LogOut } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function Perfil() {
    const { usuario, logout, actualizarUsuario } = useAuth();
    const navigate = useNavigate();
    const [actividad, setActividad] = useState<any[]>([]);
    const [puntos, setPuntos] = useState(usuario?.puntos || 0);
    const [seccionActiva, setSeccionActiva] = useState<'perfil' | 'pedidos' | 'direcciones' | 'nivel' | null>(null);
    const [modalEditarDirecto, setModalEditarDirecto] = useState(false);
    const seccionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let intervalo: any;
        if (usuario) {
            const fetchActividad = async () => {
                try {
                    const res = await api.get('/pedidos');
                    const mapeados = (res.data || []).map((p: any) => ({
                        id: p.id,
                        producto: `Pedido #${p.id}`,
                        fecha: p.created_at || p.creado_en ? new Date(p.created_at || p.creado_en).toLocaleDateString('es-GT', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' }) : 'Reciente',
                        total: parseFloat(p.total || 0),
                        estado: p.estado || 'Pendiente'
                    }));
                    setActividad(mapeados);
                } catch (err) {
                    console.error("Error al obtener pedidos:", err);
                }

                try {
                    const res = await api.get('/cliente/perfil');
                    setPuntos(res.data.puntos || 0);
                    actualizarUsuario(res.data);
                } catch (err) {
                    console.error("Error al obtener perfil completo:", err);
                }
            };
            fetchActividad();
            intervalo = setInterval(fetchActividad, 5000);
        }
        return () => clearInterval(intervalo);
    }, [usuario]);

    function cerrarSesion() {
        logout();
        navigate("/login");
    }

    const seleccionarSeccion = (seccion: 'perfil' | 'pedidos' | 'direcciones' | 'nivel') => {
        setSeccionActiva(seccion);
        setTimeout(() => {
            seccionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };

    const abrirEdicionNombre = () => {
        setSeccionActiva('perfil');
        setModalEditarDirecto(true);
        setTimeout(() => setModalEditarDirecto(false), 500);
    };

    return (
        <div className="relative flex-grow min-h-screen flex flex-col pt-6 pb-20 bg-[#FAF6F0] text-[#382320]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                
                {/* Encabezado Estilo App con Botón de Cerrar Sesión Café Expreso Arriba */}
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-stone-200/80">
                    <Link to="/" className="flex items-center gap-2 text-[#382320]/80 hover:text-[#382320] font-bold text-lg transition-colors font-display">
                        <ChevronLeft size={24} />
                        <span>Mi cuenta</span>
                    </Link>

                    {/* Botón Cerrar Sesión en Café Expreso Corporativo (Sin Amarillo) */}
                    <button
                        onClick={cerrarSesion}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4e362e] hover:bg-[#382320] text-white font-bold transition-all text-xs active:scale-95 cursor-pointer shadow-sm"
                    >
                        <LogOut size={14} />
                        <span>Cerrar sesión</span>
                    </button>
                </div>

                {/* Header Centrado con Avatar, Nombre y Botón de Editar */}
                <ProfileHeader onEditName={abrirEdicionNombre} />

                {/* Accesos Directos Superiores (Grid 2 Columnas estilo App en Tarjetas Blancas rounded-[2.5rem]) */}
                <div className="grid grid-cols-2 gap-5 mb-8">
                    <button
                        onClick={() => seleccionarSeccion('pedidos')}
                        className={`p-8 rounded-[2.5rem] border transition-all text-center flex flex-col items-center justify-center gap-4 cursor-pointer ${
                            seccionActiva === 'pedidos' 
                                ? 'bg-white border-[#8c6756] text-[#382320] shadow-md scale-[1.02]' 
                                : 'bg-white hover:bg-stone-50 border-slate-100 text-[#382320] shadow-sm'
                        }`}
                    >
                        <div className="w-14 h-14 rounded-2xl bg-[#8c6756]/15 text-[#8c6756] flex items-center justify-center">
                            <ShoppingBag size={28} />
                        </div>
                        <span className="font-display font-extrabold text-base sm:text-lg">Pedidos realizados</span>
                    </button>

                    <Link
                        to="/recompensas"
                        className="p-8 rounded-[2.5rem] bg-white hover:bg-stone-50 border border-slate-100 transition-all text-center flex flex-col items-center justify-center gap-4 text-[#382320] shadow-sm cursor-pointer"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-[#8c6756]/15 text-[#8c6756] flex items-center justify-center">
                            <Coffee size={28} />
                        </div>
                        <span className="font-display font-extrabold text-base sm:text-lg">Puntos Manhattan ({puntos} pts)</span>
                    </Link>
                </div>

                {/* Lista de Opciones Estilo App en Tarjeta Blanca Limpia rounded-[2.5rem] */}
                <div className="bg-white rounded-[2.5rem] border border-slate-100 divide-y divide-stone-100 mb-8 shadow-sm overflow-hidden">
                    {/* Configuración de la cuenta */}
                    <button 
                        onClick={() => seleccionarSeccion('perfil')}
                        className={`w-full p-6 flex items-center gap-4 text-left hover:bg-stone-50 transition-colors group cursor-pointer ${seccionActiva === 'perfil' ? 'bg-stone-50 border-l-4 border-[#8c6756]' : ''}`}
                    >
                        <Sliders size={24} className="text-[#8c6756] flex-shrink-0" />
                        <div>
                            <h3 className="font-display font-extrabold text-[#382320] text-lg group-hover:text-[#8c6756] transition-colors">
                                Configuración de la cuenta
                            </h3>
                            <p className="text-stone-500 text-xs mt-0.5 font-medium">
                                Gestionar tus datos de acceso y contacto
                            </p>
                        </div>
                    </button>

                    {/* Mis direcciones */}
                    <button 
                        onClick={() => seleccionarSeccion('direcciones')}
                        className={`w-full p-6 flex items-center gap-4 text-left hover:bg-stone-50 transition-colors group cursor-pointer ${seccionActiva === 'direcciones' ? 'bg-stone-50 border-l-4 border-[#8c6756]' : ''}`}
                    >
                        <MapPin size={24} className="text-[#8c6756] flex-shrink-0" />
                        <div>
                            <h3 className="font-display font-extrabold text-[#382320] text-lg group-hover:text-[#8c6756] transition-colors">
                                Mis direcciones
                            </h3>
                            <p className="text-stone-500 text-xs mt-0.5 font-medium">
                                Gestionar tus direcciones de entrega
                            </p>
                        </div>
                    </button>

                    {/* Nivel & Beneficios */}
                    <button 
                        onClick={() => seleccionarSeccion('nivel')}
                        className={`w-full p-6 flex items-center gap-4 text-left hover:bg-stone-50 transition-colors group cursor-pointer ${seccionActiva === 'nivel' ? 'bg-stone-50 border-l-4 border-[#8c6756]' : ''}`}
                    >
                        <Award size={24} className="text-[#8c6756] flex-shrink-0" />
                        <div>
                            <h3 className="font-display font-extrabold text-[#382320] text-lg group-hover:text-[#8c6756] transition-colors">
                                Nivel de membresía & Beneficios
                            </h3>
                            <p className="text-stone-500 text-xs mt-0.5 font-medium">
                                Consultar el nivel de tu cuenta e historial de puntos
                            </p>
                        </div>
                    </button>
                </div>

                {/* Contenido Dinámico Emergente Desplegado Arriba */}
                <div ref={seccionRef} className="scroll-mt-24">
                    {seccionActiva === 'perfil' && <ProfileInfo abrirModalDirecto={modalEditarDirecto} />}
                    {seccionActiva === 'direcciones' && <ProfileInfo abrirModalDirecto={false} />}
                    {seccionActiva === 'nivel' && (
                        <div className="space-y-6">
                            <ProfileStats puntos={puntos} favoritos={0} pedidos={actividad.length} />
                            <ProfileLevel puntos={puntos} />
                        </div>
                    )}
                    {seccionActiva === 'pedidos' && <ProfileActivity pedidos={actividad} />}
                </div>

            </div>
        </div>
    );
}
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import logo from '../../assets/images/logobl.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { aplicarPromocion } = useCart();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
  
    try {
      const respuesta = await api.post('/auth/login', { email, password });
      
      if (respuesta.data.token && respuesta.data.usuario) {
        login(respuesta.data.token, respuesta.data.usuario);

        const promoPendiente = sessionStorage.getItem('promo_pendiente');
        if (promoPendiente) {
          try {
            const promoObj = JSON.parse(promoPendiente);
            const res = await aplicarPromocion(promoObj);
            if (!res.exito) {
              alert(res.mensaje || 'Lo sentimos, ya utilizaste este cupón');
            }
            sessionStorage.removeItem('promo_pendiente');
          } catch (pErr) {
            console.error("Error al aplicar promoción pendiente:", pErr);
          }
        }

        const rolNormalizado = (respuesta.data.usuario.rol || '').toLowerCase();
        const tipoNormalizado = (respuesta.data.usuario.tipo || '').toLowerCase();
        const esAdmin = tipoNormalizado === 'admin' ||
                        ['administrador', 'admin', 'supervisor', 'pedidos'].some(r => rolNormalizado.includes(r));

        if (esAdmin) {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/menu', { replace: true });
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message;
      if (err.response?.status === 401 || msg === 'Credenciales inválidas') {
        setError('Usuario o contraseña incorrectos');
      } else {
        setError(msg || 'Usuario o contraseña incorrectos');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex-grow bg-[#FAF6F0] min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-[#382320] animate-fade-in relative overflow-hidden">
      
      {/* Resplandores ambientales estilo Apple Glass */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#8c6756]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-[450px] h-[250px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Tarjeta de Inicio de Sesión Amplia y Acogedora en Apple Glass Pro */}
      <div className="max-w-xl w-full bg-white/75 backdrop-blur-3xl rounded-[3rem] border border-white/90 p-8 sm:p-12 shadow-[0_8px_32px_-4px_rgba(56,35,32,0.10),0_32px_80px_-12px_rgba(140,103,86,0.18),0_2px_8px_0_rgba(255,255,255,0.8)_inset] animate-slide-up text-[#382320] relative z-10 my-4">
        
        {/* Encabezado y Logo */}
        <div className="text-center mb-9">

          <div className="w-20 h-20 bg-white/60 backdrop-blur-md rounded-3xl border border-white/80 flex items-center justify-center mx-auto mb-4 shadow-2xs">
            <img src={logo} alt="Logo Manhattan" className="h-12 w-auto object-contain" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-[#382320] tracking-tight">
            ¡Qué gusto verte de nuevo!
          </h2>

          <p className="text-stone-500 text-xs sm:text-sm font-medium mt-2 max-w-sm mx-auto">
            Ingresa a tu cuenta para disfrutar de tu café favorito y tus puntos acumulados.
          </p>
        </div>

        {error && (
          <div className="bg-[#382320]/5 backdrop-blur-md text-[#382320] p-4 rounded-2xl flex items-center gap-3 mb-6 border border-[#382320]/15 text-xs font-semibold animate-slide-up shadow-2xs">
            <AlertCircle size={18} className="text-[#8c6756] flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email en Cápsula de Cristal */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-[#382320] transition-colors">
              <Mail size={18} />
            </div>
            <input
              type="email"
              id="email"
              required
              className="peer w-full pl-11 pr-4 pt-5 pb-2 rounded-2xl bg-white/60 backdrop-blur-md border border-stone-200/80 text-[#382320] focus:outline-none focus:ring-4 focus:ring-[#382320]/10 focus:border-[#382320] focus:bg-white transition-all duration-300 text-xs sm:text-sm font-medium placeholder-transparent shadow-2xs"
              placeholder="Correo Electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label 
              htmlFor="email"
              className="absolute left-11 top-1.5 text-stone-500 text-[10px] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-stone-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#382320] font-extrabold uppercase tracking-wider cursor-text"
            >
              Correo Electrónico
            </label>
          </div>

          {/* Contraseña en Cápsula de Cristal */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-[#382320] transition-colors">
              <Lock size={18} />
            </div>
            <input
              type="password"
              id="password"
              required
              className="peer w-full pl-11 pr-4 pt-5 pb-2 rounded-2xl bg-white/60 backdrop-blur-md border border-stone-200/80 text-[#382320] focus:outline-none focus:ring-4 focus:ring-[#382320]/10 focus:border-[#382320] focus:bg-white transition-all duration-300 text-xs sm:text-sm font-medium placeholder-transparent shadow-2xs"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label 
              htmlFor="password"
              className="absolute left-11 top-1.5 text-stone-500 text-[10px] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-stone-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#382320] font-extrabold uppercase tracking-wider cursor-text"
            >
              Contraseña
            </label>
          </div>
          
          <button 
            type="submit" 
            disabled={cargando}
            className={`w-full bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-xs uppercase tracking-widest rounded-2xl py-4 shadow-md hover:shadow-lg transition-all duration-300 active:scale-95 border border-[#4e362e] cursor-pointer flex items-center justify-center gap-2 ${cargando ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <span>{cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}</span>
            {!cargando && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="mt-9 text-center pt-6 border-t border-stone-200/60">
          <p className="text-stone-500 text-xs sm:text-sm font-medium">
            ¿Aún no tienes cuenta?{' '}
            <Link to="/registro" className="text-[#382320] font-extrabold hover:underline transition-all">
              Crea tu cuenta aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

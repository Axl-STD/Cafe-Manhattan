import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/images/logo2.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Capturar si venía de un flujo de redirección (por ejemplo, al intentar comprar desde una promo)
  const estadoPrevio = location.state as {
    redirectTo?: string;
    productoPendiente?: any;
  } | null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const respuesta = await api.post('/auth/login', { email, password });
      
      const token = respuesta.data.token || respuesta.data.accessToken;
      const usuario = respuesta.data.usuario || respuesta.data.user;

      if (token && usuario) {
        // Guardar sesión
        login(token, usuario);

        // REQUERIMIENTO 10: Redirección condicional según rol del usuario
        const rolNormalizado = (usuario.rol || usuario.role || '').toLowerCase();

        if (
          rolNormalizado.includes('admin') || 
          rolNormalizado.includes('administrador') || 
          rolNormalizado.includes('empleado')
        ) {
          // Si posee un rol administrativo, dirigirlo automáticamente al panel administrativo
          navigate('/admin', { replace: true });
        } else {
          // Si el usuario es cliente, dirigirlo a la cafetería/perfil (o a su ruta previa)
          const destino = estadoPrevio?.redirectTo || '/perfil';
          navigate(destino, { replace: true });
        }
      }
    } catch (err: any) {
      setError(
        err.response?.data?.error || 
        err.response?.data?.message || 
        'Ocurrió un error al iniciar sesión. Verifica tus credenciales.'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex-grow bg-[#FAF6F0] min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-[#382320] animate-fade-in relative overflow-hidden">
      
      {/* Resplandores ambientales estilo Apple Glass */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#8c6756]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-[450px] h-[250px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Tarjeta de Inicio de Sesión */}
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
          <div className="bg-red-50/90 backdrop-blur-md text-red-600 p-4 rounded-2xl flex items-start gap-3 mb-6 border border-red-200 text-xs font-medium animate-slide-up shadow-2xs">
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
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

          {/* Contraseña */}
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
          
          <div className="flex justify-end pt-1">
            <a href="#" className="text-xs text-[#8c6756] font-extrabold hover:underline transition-colors">
              ¿Olvidaste tu contraseña?
            </a>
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
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/images/logo2.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const respuesta = await api.post('/auth/login', { email, password });
      
      if (respuesta.data.token && respuesta.data.usuario) {
        // Bloquear acceso a administradores en el portal de clientes
        const rolNormalizado = respuesta.data.usuario.rol.toLowerCase();
        if (rolNormalizado.includes('admin')) {
          setError('Acceso denegado. Utiliza el portal de administración para iniciar sesión.');
          return;
        }

        login(respuesta.data.token, respuesta.data.usuario);
        navigate('/perfil');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Ocurrió un error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="relative flex-grow min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Imagen de fondo de cafetería (clientes cómodos) */}
      <div className="fixed inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1525610553991-2bede1a236e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
          alt="Clientes en cafetería" 
          className="w-full h-full object-cover scale-105 animate-slow-zoom"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/50 to-black/80 backdrop-blur-[2px]"></div>
      </div>

      <div className="relative z-10 max-w-md w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 p-10 animate-fade-in">
        <div className="text-center mb-10">
          <div className="mx-auto flex justify-center mb-4">
            <img src={logo} alt="Logo Manhattan" className="h-16 w-auto object-contain drop-shadow-md" />
          </div>
          <h2 className="text-3xl font-display font-bold text-coffee-950">Bienvenido de nuevo</h2>
          <p className="text-coffee-700/90 mt-2 font-medium">Ingresa a tu cuenta para continuar</p>
        </div>

        {error && (
          <div className="bg-red-50/90 text-red-600 p-4 rounded-xl flex items-start gap-3 mb-6 border border-red-200 shadow-sm animate-slide-up">
            <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email con Floating Label */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-coffee-400">
              <Mail size={20} />
            </div>
            <input
              type="email"
              id="email"
              required
              className="peer w-full pl-12 pr-4 pt-5 pb-2 rounded-xl bg-white/80 border border-coffee-200 text-coffee-900 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:border-transparent transition-all shadow-sm placeholder-transparent"
              placeholder="Correo Electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label 
              htmlFor="email"
              className="absolute left-12 top-1.5 text-coffee-700 text-xs transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-coffee-500 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-coffee-700 font-medium cursor-text"
            >
              Correo Electrónico
            </label>
          </div>

          {/* Contraseña con Floating Label */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-coffee-400">
              <Lock size={20} />
            </div>
            <input
              type="password"
              id="password"
              required
              className="peer w-full pl-12 pr-4 pt-5 pb-2 rounded-xl bg-white/80 border border-coffee-200 text-coffee-900 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:border-transparent transition-all shadow-sm placeholder-transparent"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label 
              htmlFor="password"
              className="absolute left-12 top-1.5 text-coffee-700 text-xs transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-coffee-500 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-coffee-700 font-medium cursor-text"
            >
              Contraseña
            </label>
          </div>
          
          <div className="flex justify-end mt-2">
            <a href="#" className="text-sm text-coffee-600 hover:text-coffee-800 font-medium transition-colors hover:underline">¿Olvidaste tu contraseña?</a>
          </div>

          <button 
            type="submit" 
            disabled={cargando}
            className={`w-full bg-coffee-800 text-white font-medium text-lg rounded-xl flex justify-center py-3.5 shadow-md hover:shadow-lg hover:bg-coffee-900 transition-all active:scale-[0.98] ${cargando ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-coffee-100/60">
          <p className="text-coffee-700">
            ¿No tienes una cuenta?{' '}
            <Link to="/registro" className="text-coffee-900 font-bold hover:underline transition-all">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

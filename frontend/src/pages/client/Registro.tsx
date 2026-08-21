import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, AlertCircle, Phone, MapPin } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/images/logo2.png';

export default function Registro() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validación de correo
    if (!email.includes('@') || !email.endsWith('.com')) {
      setError('El correo debe contener un "@" y terminar en ".com".');
      return;
    }

    // Validación de teléfono (solo números y máximo 8)
    const telefonoSoloNumeros = telefono.replace(/\D/g, '');
    if (telefonoSoloNumeros.length !== 8) {
      setError('El teléfono debe tener exactamente 8 números.');
      return;
    }

    // Validación de contraseña segura
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!passwordRegex.test(password)) {
      setError('La contraseña debe contener al menos una mayúscula, una minúscula, un número, un carácter especial y mínimo 8 caracteres en total.');
      return;
    }

    setCargando(true);

    try {
      // Consumo del endpoint de registro real para guardar el nuevo cliente

      const payload: any = { nombre, email, password };
      if (telefono.trim()) payload.telefono = telefono.trim();
      if (direccion.trim()) payload.direccion = direccion.trim();
      
      const respuesta = await api.post('/auth/register', payload);
      
      if (respuesta.data.token && respuesta.data.usuario) {
        login(respuesta.data.token, respuesta.data.usuario);
        navigate('/perfil');
      }
    } catch (err: any) {
      const data = err.response?.data;
      if (data?.detalles && Array.isArray(data.detalles)) {
        const mensajes = data.detalles.map((d: any) => {
          if (d.path === 'password') return 'La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un símbolo.';
          if (d.path === 'email') return 'El correo electrónico no es válido.';
          return d.msg ? `${d.path}: ${d.msg}` : `Dato inválido en: ${d.path}`;
        });
        setError(mensajes[0] || 'Verifica los datos ingresados.');
      } else {
        setError(data?.error || data?.message || 'Ocurrió un error al registrarte. Verifica los datos.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="relative flex-grow min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Imagen de fondo de cafetería */}
      <div className="fixed inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1525610553991-2bede1a236e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
          alt="Clientes en cafetería" 
          className="w-full h-full object-cover scale-105 animate-slow-zoom"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/50 to-black/80 backdrop-blur-[2px]"></div>
      </div>

      <div className="relative z-10 max-w-xl w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 p-8 sm:p-10 animate-fade-in my-8">
        <div className="text-center mb-10">
          <div className="mx-auto flex justify-center mb-4">
            <img src={logo} alt="Logo Manhattan" className="h-16 w-auto object-contain drop-shadow-md" />
          </div>
          <h2 className="text-3xl font-display font-bold text-coffee-950">Únete a nuestra familia</h2>
          <p className="text-coffee-700/90 mt-2 font-medium">Crea tu cuenta para disfrutar de beneficios exclusivos</p>
        </div>

        {error && (
          <div className="bg-red-50/90 text-red-600 p-4 rounded-xl flex items-start gap-3 mb-6 border border-red-200 shadow-sm animate-slide-up">
            <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Nombre con Floating Label */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-coffee-400">
                <User size={20} />
              </div>
              <input
                type="text"
                id="nombre"
                required
                className="peer w-full pl-12 pr-4 pt-5 pb-2 rounded-xl bg-white/80 border border-coffee-200 text-coffee-900 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:border-transparent transition-all shadow-sm placeholder-transparent"
                placeholder="Nombre Completo"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
              <label 
                htmlFor="nombre"
                className="absolute left-12 top-1.5 text-coffee-700 text-xs transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-coffee-500 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-coffee-700 font-medium cursor-text"
              >
                Nombre Completo
              </label>
            </div>

            {/* Teléfono con Floating Label */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-coffee-400">
                <Phone size={20} />
              </div>
              <input
                type="tel"
                id="telefono"
                maxLength={8}
                className="peer w-full pl-12 pr-4 pt-5 pb-2 rounded-xl bg-white/80 border border-coffee-200 text-coffee-900 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:border-transparent transition-all shadow-sm placeholder-transparent"
                placeholder="Teléfono"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ''))}
              />
              <label 
                htmlFor="telefono"
                className="absolute left-12 top-1.5 text-coffee-700 text-xs transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-coffee-500 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-coffee-700 font-medium cursor-text"
              >
                Teléfono
              </label>
            </div>
          </div>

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
          <div>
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
            <p className="text-xs text-coffee-500 mt-2 ml-2">Mínimo 8 caracteres, con 1 mayúscula, 1 minúscula, 1 número y 1 carácter especial.</p>
          </div>

          {/* Dirección con Floating Label */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-coffee-400">
              <MapPin size={20} />
            </div>
            <input
              type="text"
              id="direccion"
              className="peer w-full pl-12 pr-4 pt-5 pb-2 rounded-xl bg-white/80 border border-coffee-200 text-coffee-900 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:border-transparent transition-all shadow-sm placeholder-transparent"
              placeholder="Dirección de Envío Principal"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            />
            <label 
              htmlFor="direccion"
              className="absolute left-12 top-1.5 text-coffee-700 text-xs transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-coffee-500 peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-coffee-700 font-medium cursor-text"
            >
              Dirección de Envío Principal
            </label>
          </div>

          <button 
            type="submit" 
            disabled={cargando}
            className={`w-full bg-coffee-800 text-white font-medium text-lg rounded-xl flex justify-center py-3.5 shadow-md hover:shadow-lg hover:bg-coffee-900 transition-all active:scale-[0.98] mt-4 ${cargando ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {cargando ? 'Creando cuenta...' : 'Crear Cuenta'}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-coffee-100/60">
          <p className="text-coffee-700">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="text-coffee-900 font-bold hover:underline transition-all">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

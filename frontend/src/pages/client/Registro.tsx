import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, AlertCircle, Phone, MapPin, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/images/logobl.png';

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
    <div className="flex-grow bg-[#FAF6F0] min-h-[calc(100vh-4rem)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 text-[#382320] animate-fade-in relative overflow-hidden">
      
      {/* Resplandores ambientales estilo Apple Glass */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#8c6756]/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-1/4 w-[450px] h-[250px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Tarjeta de Registro Apple Glass Pro */}
      <div className="max-w-xl w-full bg-white/70 backdrop-blur-3xl rounded-[3rem] border border-white/90 p-8 sm:p-11 shadow-[0_32px_70px_-15px_rgba(0,0,0,0.06)] animate-slide-up my-4 text-[#382320] relative z-10">
        
        {/* Encabezado y Logo */}
        <div className="text-center mb-9">
          <div className="w-20 h-20 bg-white/60 backdrop-blur-md rounded-3xl border border-white/80 flex items-center justify-center mx-auto mb-4 shadow-2xs">
            <img src={logo} alt="Logo Manhattan" className="h-12 w-auto object-contain" />
          </div>
          <h2 className="text-3xl font-display font-extrabold text-[#382320] tracking-tight">
            Únete a nuestra familia
          </h2>
          <p className="text-stone-500 text-xs font-medium mt-2">
            Crea tu cuenta para disfrutar de beneficios y promociones exclusivas
          </p>
        </div>

        {error && (
          <div className="bg-red-50/90 backdrop-blur-md text-red-600 p-4 rounded-2xl flex items-start gap-3 mb-6 border border-red-200 text-xs font-medium animate-slide-up shadow-2xs">
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Nombre */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-[#382320] transition-colors">
                <User size={18} />
              </div>
              <input
                type="text"
                id="nombre"
                required
                className="peer w-full pl-11 pr-4 pt-5 pb-2 rounded-2xl bg-white/60 backdrop-blur-md border border-stone-200/80 text-[#382320] focus:outline-none focus:ring-4 focus:ring-[#382320]/10 focus:border-[#382320] focus:bg-white transition-all duration-300 text-xs font-medium placeholder-transparent shadow-2xs"
                placeholder="Nombre Completo"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
              <label 
                htmlFor="nombre"
                className="absolute left-11 top-1.5 text-stone-500 text-[10px] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-stone-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#382320] font-extrabold uppercase tracking-wider cursor-text"
              >
                Nombre Completo
              </label>
            </div>

            {/* Teléfono */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-[#382320] transition-colors">
                <Phone size={18} />
              </div>
              <input
                type="tel"
                id="telefono"
                maxLength={8}
                className="peer w-full pl-11 pr-4 pt-5 pb-2 rounded-2xl bg-white/60 backdrop-blur-md border border-stone-200/80 text-[#382320] focus:outline-none focus:ring-4 focus:ring-[#382320]/10 focus:border-[#382320] focus:bg-white transition-all duration-300 text-xs font-medium placeholder-transparent shadow-2xs"
                placeholder="Teléfono"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ''))}
              />
              <label 
                htmlFor="telefono"
                className="absolute left-11 top-1.5 text-stone-500 text-[10px] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-stone-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#382320] font-extrabold uppercase tracking-wider cursor-text"
              >
                Teléfono
              </label>
            </div>
          </div>

          {/* Email */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-[#382320] transition-colors">
              <Mail size={18} />
            </div>
            <input
              type="email"
              id="email"
              required
              className="peer w-full pl-11 pr-4 pt-5 pb-2 rounded-2xl bg-white/60 backdrop-blur-md border border-stone-200/80 text-[#382320] focus:outline-none focus:ring-4 focus:ring-[#382320]/10 focus:border-[#382320] focus:bg-white transition-all duration-300 text-xs font-medium placeholder-transparent shadow-2xs"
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
          <div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-[#382320] transition-colors">
                <Lock size={18} />
              </div>
              <input
                type="password"
                id="password"
                required
                className="peer w-full pl-11 pr-4 pt-5 pb-2 rounded-2xl bg-white/60 backdrop-blur-md border border-stone-200/80 text-[#382320] focus:outline-none focus:ring-4 focus:ring-[#382320]/10 focus:border-[#382320] focus:bg-white transition-all duration-300 text-xs font-medium placeholder-transparent shadow-2xs"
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
            <p className="text-[11px] text-stone-400 mt-1.5 ml-2">Mínimo 8 caracteres, con 1 mayúscula, 1 minúscula, 1 número y 1 símbolo.</p>
          </div>

          {/* Dirección */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-[#382320] transition-colors">
              <MapPin size={18} />
            </div>
            <input
              type="text"
              id="direccion"
              className="peer w-full pl-11 pr-4 pt-5 pb-2 rounded-2xl bg-white/60 backdrop-blur-md border border-stone-200/80 text-[#382320] focus:outline-none focus:ring-4 focus:ring-[#382320]/10 focus:border-[#382320] focus:bg-white transition-all duration-300 text-xs font-medium placeholder-transparent shadow-2xs"
              placeholder="Dirección de Envío Principal"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            />
            <label 
              htmlFor="direccion"
              className="absolute left-11 top-1.5 text-stone-500 text-[10px] transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-stone-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#382320] font-extrabold uppercase tracking-wider cursor-text"
            >
              Dirección de Envío Principal
            </label>
          </div>

          <button 
            type="submit" 
            disabled={cargando}
            className={`w-full bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold text-xs uppercase tracking-widest rounded-2xl py-4 shadow-md hover:shadow-lg transition-all duration-300 active:scale-95 border border-[#4e362e] cursor-pointer flex items-center justify-center gap-2 mt-2 ${cargando ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <span>{cargando ? 'Creando cuenta...' : 'Crear Cuenta'}</span>
            {!cargando && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-stone-200/60">
          <p className="text-stone-500 text-xs font-medium">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="text-[#382320] font-extrabold hover:underline transition-all">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

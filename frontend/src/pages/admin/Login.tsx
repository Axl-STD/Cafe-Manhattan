import { useState } from "react";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import logo from "../../assets/images/logo2.png";
import Button from "../../components/ui/Button/Button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Debes ingresar tu correo y contraseña.");
      return;
    }

    try {
      setLoading(true);
      
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      login(data.token, data.usuario);
      if (data.usuario?.rol === 'pedidos') {
        navigate("/admin/pedidos");
      } else {
        navigate("/admin/dashboard");
      }
      
    } catch (err: any) {
      setError(err.response?.data?.error || "Error al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen font-sans relative flex flex-col p-6 bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1559525839-b184a4d698c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")' }}
    >
      {/* Capa superpuesta oscura */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"></div>

      {/* Contenido Principal: Tarjeta Centrada Glassmorphism */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center w-full max-w-md mx-auto">
        <div className="w-full bg-white/5 backdrop-blur-2xl p-8 sm:p-10 rounded-[2rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] border border-white/20 animate-slide-up">
          
          <div className="mb-8 flex flex-row items-center justify-center gap-4">
            <img
              src={logo}
              alt="Logo Café Manhattan"
              className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            />
            <h2 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight drop-shadow-md">
              Iniciar Sesión
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {error && (
              <div className="p-3 text-sm font-medium text-red-200 bg-red-900/50 border border-red-500/30 rounded-xl flex items-center gap-2 animate-fade-in backdrop-blur-sm">
                <span className="flex-1">{error}</span>
              </div>
            )}

            {/* Correo Electrónico Flotante - Tema Oscuro/Cristal */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/50 group-focus-within:text-white transition-colors">
                <FiMail size={18} />
              </div>
              <input
                type="email"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="peer block w-full pl-11 pr-4 pt-6 pb-2 border border-white/10 rounded-2xl text-white bg-black/20 hover:bg-black/30 focus:bg-black/40 focus:ring-2 focus:ring-white/20 focus:border-white/30 outline-none transition-all duration-300 backdrop-blur-sm [&:-webkit-autofill]:transition-colors [&:-webkit-autofill]:duration-[5000s] [&:-webkit-autofill]:text-fill-white"
                style={{ WebkitTextFillColor: 'white' }}
              />
              <label 
                htmlFor="email"
                className={`absolute left-11 pointer-events-none transition-all duration-300
                  ${email ? 'top-1.5 text-[11px] text-white/60' : 'top-3.5 text-sm text-white/60'} 
                  peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:text-white font-medium`}
              >
                Correo electrónico
              </label>
            </div>

            {/* Contraseña Flotante - Tema Oscuro/Cristal */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/50 group-focus-within:text-white transition-colors">
                <FiLock size={18} />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="peer block w-full pl-11 pr-12 pt-6 pb-2 border border-white/10 rounded-2xl text-white bg-black/20 hover:bg-black/30 focus:bg-black/40 focus:ring-2 focus:ring-white/20 focus:border-white/30 outline-none transition-all duration-300 backdrop-blur-sm [&:-webkit-autofill]:transition-colors [&:-webkit-autofill]:duration-[5000s] [&:-webkit-autofill]:text-fill-white"
                style={{ WebkitTextFillColor: 'white' }}
              />
              <label 
                htmlFor="password"
                className={`absolute left-11 pointer-events-none transition-all duration-300
                  ${password ? 'top-1.5 text-[11px] text-white/60' : 'top-3.5 text-sm text-white/60'} 
                  peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:text-white font-medium`}
              >
                Contraseña
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/50 hover:text-white transition-colors focus:outline-none z-10"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>

            {/* Botón de Submit */}
            <div className="pt-4">
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 bg-coffee-600/80 hover:bg-coffee-500/90 text-white font-semibold rounded-2xl shadow-lg transition-all duration-300 hover:shadow-coffee-500/25 hover:-translate-y-0.5 border border-white/10 backdrop-blur-md"
              >
                {loading ? "Iniciando sesión..." : "Iniciar sesión"}
              </Button>
            </div>

          </form>
        </div>
      </main>

      {/* Footer hasta abajo con fuente normal */}
      <footer className="relative z-10 text-center text-white/60 text-sm animate-fade-in font-normal mt-4 tracking-wide">
        &copy; 2026 Cafetería Manhattan. Todos los derechos reservados.
      </footer>
    </div>
  );
}

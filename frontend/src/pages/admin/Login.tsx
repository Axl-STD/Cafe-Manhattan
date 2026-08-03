import { useState } from "react";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";

import logo from "../../assets/images/logo.png";
import Button from "../../components/ui/Button/Button";

import { Link, useNavigate } from "react-router-dom";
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

    navigate("/admin/dashboard");

  } catch (err: any) {
    setError(
      err.response?.data?.error || "No fue posible iniciar sesión."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <main className="min-h-screen bg-[#F7F4EF]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Panel izquierdo */}
        <section className="hidden bg-[#6F4E37] p-12 text-white lg:flex items-center justify-center">

          <div className="max-w-md space-y-8">

            <div className="flex justify-center lg:justify-start">
              <img
                src={logo}
                alt="Logo Café Manhattan"
                className="h-56 w-auto object-contain"
              />
            </div>

            <h1 className="text-4xl font-bold tracking-wide">
              Panel Administrativo
            </h1>

            <p className="max-w-sm text-lg leading-8 text-white/90">
              Administra productos, pedidos, promociones y usuarios
              desde un solo lugar de forma rápida y segura.
            </p>

          </div>

        </section>

        {/* Panel derecho */}
        <section className="flex items-center justify-center p-8">

          <div className="w-full max-w-lg rounded-3xl bg-white p-10 shadow-xl">

            <h2 className="text-5xl font-bold text-[#2D2D2D]">
              Bienvenido
            </h2>

            <p className="mb-8 mt-2 text-gray-500">
              Inicia sesión para acceder al panel administrativo.
            </p>

<form
  className="space-y-6"
  onSubmit={handleSubmit}
  noValidate
>
              {/* Correo */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#2D2D2D]"
                >
                  Correo electrónico
                </label>

                <div className="relative">

                  <FiMail
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-gray-400
                    "
                  />

                  <input
                  autoFocus
                  required
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
  setEmail(e.target.value);
  setError("");
}}
                    autoComplete="email"
                    placeholder="correo@ejemplo.com"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-[#D9D1C7]
                      bg-white
                      py-3
                      pl-11
                      pr-4
                      outline-none
                      transition
                      focus:border-[#6F4E37]
                      focus:ring-2
                      focus:ring-[#A67C52]/30
                    "
                    
                  />
                  

                </div>

              </div>

              {/* Contraseña */}

              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#2D2D2D]"
                >
                  Contraseña
                </label>

                <div className="relative">

                  <FiLock
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-gray-400
                    "
                  />

                  <input
                  required  
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
  setPassword(e.target.value);
  setError("");
}}
                    autoComplete="current-password"
                    placeholder="********"
                    className="
                      w-full
                      rounded-xl
                      border
                      border-[#D9D1C7]
                      bg-white
                      py-3
                      pl-11
                      pr-12
                      outline-none
                      transition
                      focus:border-[#6F4E37]
                      focus:ring-2
                      focus:ring-[#A67C52]/30
                    "
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="
                      absolute
                      right-4
                      top-1/2
                      -translate-y-1/2
                      text-gray-500
                      transition
                      hover:text-[#6F4E37]
                    "
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>

                </div>

              </div>

              {error && (
  <div className="rounded-xl bg-red-100 p-3 text-sm text-red-700">
    {error}
  </div>
)}

              <Button
  type="submit"
  className="mt-2"
  disabled={loading}
>
  {loading ? "Iniciando sesión..." : "Iniciar sesión"}
</Button>

              <Link
                to="/"
                className="
                  block
                  text-center
                  text-sm
                  text-[#6F4E37]
                  transition
                  hover:text-[#4B2E20]
                  hover:underline
                "
              >
                ← Volver al sitio web
              </Link>

            </form>

          </div>

        </section>

      </div>
    </main>
  );
}
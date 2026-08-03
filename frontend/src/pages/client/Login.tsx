import { useState } from "react";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaCoffee,
  FaArrowRight,
} from "react-icons/fa";

import { Link, useNavigate } from "react-router-dom";
import { login } from "../../api/auth";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [mostrarPassword, setMostrarPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  async function iniciarSesion(e: React.FormEvent) {

    e.preventDefault();

    setLoading(true);

    try {

      const respuesta = await login({
        email,
        password,
      });

      localStorage.setItem("token", respuesta.token);

      localStorage.setItem(
        "usuario",
        JSON.stringify(respuesta.usuario)
      );

      alert("Bienvenido " + respuesta.usuario.nombre);

      navigate("/");

    } catch (error: any) {

      alert(error.message);

    } finally {

      setLoading(false);

    }

  }

  return (

    <div className="min-h-screen bg-gradient-to-br from-[#4E342E] via-[#6D4C41] to-[#8D6E63] flex items-center justify-center p-6">

      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-6xl w-full grid lg:grid-cols-2">

        {/* PANEL */}

        <div className="hidden lg:flex bg-[#4E342E] justify-center items-center">

          <div className="border-4 border-dashed border-[#C8A165] rounded-3xl w-[85%] h-[80%] flex flex-col justify-center items-center">

            <span className="text-8xl">

              ☕

            </span>

            <h2 className="text-white text-4xl font-bold mt-8">

              Tu fotografía aquí

            </h2>

          </div>

        </div>

        {/* LOGIN */}

        <div className="p-12">

          <div className="flex items-center gap-4">

            <div className="bg-[#C8A165] p-4 rounded-full">

              <FaCoffee
                className="text-[#4E342E]"
                size={28}
              />

            </div>

            <div>

              <h1 className="text-3xl font-black text-[#4E342E]">

                Café Manhattan

              </h1>

              <p className="text-gray-500">

                Bienvenido nuevamente

              </p>

            </div>

          </div>

          <form
            onSubmit={iniciarSesion}
            className="mt-10 space-y-6"
          >

            <div className="relative">

              <FaEnvelope
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e)=>setEmail(e.target.value)}
                className="w-full border-2 rounded-xl py-4 pl-12 pr-4 outline-none focus:border-[#C8A165]"
              />

            </div>

            <div className="relative">

              <FaLock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={mostrarPassword ? "text":"password"}
                placeholder="Contraseña"
                value={password}
                onChange={(e)=>setPassword(e.target.value)}
                className="w-full border-2 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-[#C8A165]"
              />

              <button
                type="button"
                onClick={()=>setMostrarPassword(!mostrarPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >

                {mostrarPassword ? <FaEyeSlash/> : <FaEye/>}

              </button>

            </div>

            <button
              disabled={loading}
              className="w-full bg-[#6D4C41] hover:bg-[#4E342E] text-white py-4 rounded-xl font-bold flex justify-center items-center gap-3 transition"
            >

              {loading ? "Ingresando..." : "Iniciar Sesión"}

              <FaArrowRight/>

            </button>

          </form>

          <div className="mt-8 text-center">

            <p>

              ¿No tienes cuenta?

            </p>

            <Link
              to="/registro"
              className="font-bold text-[#6D4C41]"
            >

              Crear Cuenta

            </Link>

          </div>

        </div>

      </div>

    </div>

  );

}
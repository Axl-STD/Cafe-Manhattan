import { useState } from "react";
import {
  FaCoffee,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaPhone,
  FaUser,
  FaArrowRight,
} from "react-icons/fa";
import { Link } from "react-router-dom";

export default function Registro() {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const [formulario, setFormulario] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    telefono: "",
    password: "",
    confirmarPassword: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    });
  };

  const registrar = (e: React.FormEvent) => {
    e.preventDefault();

    console.log(formulario);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4E342E] via-[#6D4C41] to-[#8D6E63] flex items-center justify-center p-6">

      <div className="w-full max-w-7xl bg-white rounded-3xl shadow-2xl overflow-hidden grid lg:grid-cols-2">

        {/* LADO IZQUIERDO */}

        <div className="hidden lg:flex bg-[#4E342E] items-center justify-center p-10">

          <div className="w-full h-full border-4 border-dashed border-[#C8A165] rounded-3xl flex flex-col items-center justify-center">

            <span className="text-8xl">☕</span>

            <h2 className="text-white text-4xl font-bold mt-8">
              Tu fotografía aquí
            </h2>

            <p className="text-[#F5F5DC] text-center mt-6 px-8">
              Aquí colocaremos una imagen espectacular de Café Manhattan.
            </p>

          </div>

        </div>

        {/* LADO DERECHO */}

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
                Crear Cuenta
              </h1>

              <p className="text-gray-500">
                Bienvenido a Café Manhattan
              </p>

            </div>

          </div>

          <form
            onSubmit={registrar}
            className="mt-10 space-y-5"
          >

            <div className="grid md:grid-cols-2 gap-5">

              <div className="relative">

                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                <input
                  name="nombre"
                  placeholder="Nombre"
                  onChange={handleChange}
                  className="w-full border-2 border-gray-200 rounded-xl py-4 pl-12 outline-none focus:border-[#C8A165]"
                />

              </div>

              <div className="relative">

                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                <input
                  name="apellido"
                  placeholder="Apellido"
                  onChange={handleChange}
                  className="w-full border-2 border-gray-200 rounded-xl py-4 pl-12 outline-none focus:border-[#C8A165]"
                />

              </div>

            </div>

            <div className="relative">

              <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>

              <input
                name="correo"
                type="email"
                placeholder="Correo electrónico"
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl py-4 pl-12 outline-none focus:border-[#C8A165]"
              />

            </div>

            <div className="relative">

              <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>

              <input
                name="telefono"
                placeholder="Teléfono"
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl py-4 pl-12 outline-none focus:border-[#C8A165]"
              />

            </div>

            <div className="relative">

              <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>

              <input
                type={mostrarPassword ? "text" : "password"}
                name="password"
                placeholder="Contraseña"
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-[#C8A165]"
              />

              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                {mostrarPassword ? <FaEyeSlash/> : <FaEye/>}
              </button>

            </div>

            <div className="relative">

              <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/>

              <input
                type={mostrarConfirmacion ? "text" : "password"}
                name="confirmarPassword"
                placeholder="Confirmar contraseña"
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl py-4 pl-12 pr-12 outline-none focus:border-[#C8A165]"
              />

              <button
                type="button"
                onClick={() => setMostrarConfirmacion(!mostrarConfirmacion)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                {mostrarConfirmacion ? <FaEyeSlash/> : <FaEye/>}
              </button>

            </div>

            <button
              className="w-full bg-[#6D4C41] hover:bg-[#4E342E] text-white py-4 rounded-xl font-bold flex justify-center items-center gap-3 transition"
            >
              Crear Cuenta

              <FaArrowRight/>
            </button>

          </form>

          <div className="text-center mt-8">

            <p className="text-gray-600">
              ¿Ya tienes una cuenta?
            </p>

            <Link
              to="/login"
              className="text-[#6D4C41] font-bold hover:text-[#4E342E]"
            >
              Iniciar Sesión
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}
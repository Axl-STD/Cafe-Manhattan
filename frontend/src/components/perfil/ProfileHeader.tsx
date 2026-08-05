import { UserCircle, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ProfileHeader() {

    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    function cerrarSesion() {
        logout();
        navigate("/");
    }

    return (

        <div className="text-center animate-fade-in">

            <div className="flex justify-center">

                <UserCircle
                    size={130}
                    className="text-white"
                    strokeWidth={1.2}
                />

            </div>

            <h1 className="text-5xl font-display font-bold text-white mt-6">

                {usuario?.nombre}

            </h1>

            <p className="text-white/80 text-xl mt-2">

                Cliente Manhattan

            </p>

            <div className="mt-8 flex justify-center">

                <button
                    onClick={cerrarSesion}
                    className="inline-flex items-center gap-3 px-8 py-3 rounded-full bg-red-700 hover:bg-red-800 text-white transition-all duration-300 shadow-lg"
                >

                    <LogOut size={20} />

                    Cerrar sesión

                </button>

            </div>

        </div>

    );

}
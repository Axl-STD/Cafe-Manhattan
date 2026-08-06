import { useAuth } from "../../context/AuthContext";

export default function RewardHeader() {

    const { usuario } = useAuth();

    return (

        <div className="text-center mb-12 animate-fade-in">

            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 drop-shadow-lg tracking-tight">

                Programa de Recompensas

            </h1>

            <p className="text-white/90 text-lg max-w-2xl mx-auto">

                Bienvenido{usuario ? `, ${usuario.nombre}` : ""}. Acumula puntos con cada compra y canjéalos por productos exclusivos de Cafetería Manhattan.

            </p>

        </div>

    );

}
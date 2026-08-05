import { useAuth } from "../../context/AuthContext";

interface Recompensa {
    id:number;
    nombre:string;
    descripcion:string;
    puntos:number;
    imagen:string;
}

interface Props{
    puntosUsuario:number;
}

export default function RewardCards({puntosUsuario}:Props){
    const { usuario } = useAuth();

    const recompensas:Recompensa[]=[
        {
            id:1,
            nombre:"Espresso",
            descripcion:"Canjea un Espresso completamente gratis.",
            puntos:100,
            imagen:"https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=700"
        },
        {
            id:2,
            nombre:"Americano",
            descripcion:"Disfruta un Americano preparado al momento.",
            puntos:1800,
            imagen:"https://images.unsplash.com/photo-1494314671902-399b18174975?w=700"
        },
        {
            id:3,
            nombre:"Croissant Simple",
            descripcion:"Croissant recién horneado para acompañar tu café.",
            puntos:2300,
            imagen:"https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700"
        }
    ];

    return(
        <div className="grid md:grid-cols-3 gap-8 mt-10">
            {recompensas.map((recompensa)=>{
                const desbloqueada = usuario ? puntosUsuario >= recompensa.puntos : false;

                return(
                    <div
                        key={recompensa.id}
                        className="bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-white/40 flex flex-col"
                    >
                        <div className="relative h-56 overflow-hidden">
                            <img
                                src={recompensa.imagen}
                                alt={recompensa.nombre}
                                className="w-full h-full object-cover"
                            />
                            <div className={`absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-semibold
                            ${desbloqueada
                                ? "bg-[#6F4E37] text-white"
                                : "bg-white text-[#4B2E2B]"}`}>
                                {desbloqueada ? "Disponible" : `${recompensa.puntos} pts`}
                            </div>
                        </div>
                        <div className="p-6 flex flex-col flex-grow">
                            <h3 className="text-2xl font-bold text-coffee-950">
                                {recompensa.nombre}
                            </h3>
                            <p className="text-coffee-700 mt-4 flex-grow">
                                {recompensa.descripcion}
                            </p>
                            <button
                                disabled={!desbloqueada}
                                className={`mt-8 py-3 rounded-xl transition font-medium shadow-sm
                                ${desbloqueada
                                    ? "bg-coffee-900 text-white hover:bg-coffee-800 hover:shadow-md"
                                    : !usuario 
                                        ? "bg-coffee-100 text-coffee-800 cursor-not-allowed border border-coffee-200"
                                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                                }`}
                            >
                                {desbloqueada
                                    ? "Canjear recompensa"
                                    : !usuario 
                                        ? "Inicia sesión para canjear"
                                        : "Bloqueada"}
                            </button>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
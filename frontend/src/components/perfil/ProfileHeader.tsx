import { useAuth } from "../../context/AuthContext";
import { Edit2 } from "lucide-react";

interface Props {
    onEditName?: () => void;
}

export default function ProfileHeader({ onEditName }: Props) {
    const { usuario } = useAuth();
    const iniciales = usuario?.nombre ? usuario.nombre.substring(0, 2).toUpperCase() : "MH";

    return (
        <div className="flex flex-col items-center justify-center text-center mb-8 animate-fade-in">
            {/* Avatar Centrado Ejecutivo sin Amarillo */}
            <div className="w-24 h-24 rounded-full bg-[#4e362e] border-4 border-[#8c6756]/30 flex items-center justify-center text-3xl font-black text-white shadow-md mb-4 font-display">
                {iniciales}
            </div>

            {/* Nombre Centrado en Café Espresso Nítido sobre Fondo Crema */}
            <div className="flex items-center justify-center gap-2">
                <h1 className="text-3xl font-extrabold text-[#382320] font-display tracking-tight">
                    {usuario?.nombre || "Usuario Manhattan"}
                </h1>
                {onEditName && (
                    <button 
                        onClick={onEditName} 
                        className="p-2 text-[#8c6756] hover:text-[#382320] bg-stone-200/70 hover:bg-stone-300 rounded-full transition-all border border-stone-300/60 shadow-2xs cursor-pointer"
                        title="Editar Nombre"
                    >
                        <Edit2 size={16} />
                    </button>
                )}
            </div>
            <p className="text-[#8c6756] text-sm mt-1 font-semibold">
                {usuario?.email}
            </p>
        </div>
    );
}
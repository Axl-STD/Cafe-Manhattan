import { useState, useEffect } from 'react';
import api from '../../api/axios';

interface Props {
    puntos: number;
}

export default function RewardProgress({ puntos }: Props) {
    const [recompensas, setRecompensas] = useState<any[]>([]);

    useEffect(() => {
        api.get('/recompensas')
            .then(res => {
                // Ordenar por puntos y tomarlas todas para que sea dinámico
                const sorted = res.data.sort((a: any, b: any) => a.puntos_requeridos - b.puntos_requeridos);
                setRecompensas(sorted);
            })
            .catch(err => console.error("Error cargando recompensas para progreso", err));
    }, []);

    const calcularPorcentaje = () => {
        if (recompensas.length === 0) return 0;
        
        const segmentWidth = 100 / recompensas.length;
        let totalWidth = 0;
        
        for (let i = 0; i < recompensas.length; i++) {
            const currPts = recompensas[i].puntos_requeridos;
            const prevPts = i === 0 ? 0 : recompensas[i-1].puntos_requeridos;
            
            if (puntos >= currPts) {
                totalWidth += segmentWidth;
            } else {
                const fraction = (puntos - prevPts) / (currPts - prevPts);
                totalWidth += Math.max(0, fraction) * segmentWidth;
                break;
            }
        }
        return Math.min(totalWidth, 100);
    };

    const porcentaje = calcularPorcentaje();

    return(

        <div className="bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10">

            <div className="text-center">

                <h2 className="text-6xl font-display font-bold text-white">

                    {puntos}

                </h2>

                <p className="text-white/80 mt-2">

                    Puntos Manhattan

                </p>

            </div>

            <div className="mt-10 pb-16 px-4">
                <div className="relative">
                    <div className="relative h-3 bg-white/20 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-[#6F4E37] transition-all duration-700"
                            style={{ width: `${porcentaje}%` }}
                        />
                    </div>
                    
                    <div className="absolute top-[-6px] left-0 right-0 w-full flex pointer-events-none">
                        {recompensas.length > 0 ? (
                            recompensas.map((rec) => (
                                <div key={rec.id} className="flex-1 relative flex flex-col items-end">
                                    <div className={`w-6 h-6 rounded-full shadow-md translate-x-1/2 ${puntos >= rec.puntos_requeridos ? 'bg-[#6F4E37] border-2 border-[#8C6246]' : 'bg-[#d1d5db]/40 border-2 border-white/20'}`}></div>
                                    <div className="mt-2 text-center w-24 translate-x-1/2">
                                        <p className="text-white text-xs font-bold leading-tight line-clamp-2">
                                            {rec.nombre}
                                        </p>
                                        <small className="text-white/80 text-[10px]">
                                            {rec.puntos_requeridos} pts
                                        </small>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="mt-4 text-center text-white/70 text-sm w-full">Cargando recompensas...</div>
                        )}
                    </div>
                </div>
            </div>

        </div>

    );

}
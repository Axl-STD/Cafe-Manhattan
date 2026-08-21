import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Coffee } from 'lucide-react';

interface Props {
    puntos: number;
}

export default function RewardProgress({ puntos }: Props) {
    const [recompensas, setRecompensas] = useState<any[]>([]);

    useEffect(() => {
        api.get('/recompensas')
            .then(res => {
                const sorted = res.data.sort((a: any, b: any) => a.puntos_requeridos - b.puntos_requeridos);
                setRecompensas(sorted);
            })
            .catch(err => console.error("Error cargando recompensas para progreso", err));
    }, []);

    const maxPuntos = recompensas.length > 0 ? recompensas[recompensas.length - 1].puntos_requeridos : 100;
    const porcentaje = Math.min(Math.max((puntos / maxPuntos) * 100, 0), 100);

    return (
        <div className="relative mb-12 animate-slide-up">
            
            {/* Optimización de Rendimiento 60FPS Acelerada por Hardware (GPU Acceleration) */}
            <style>{`
                @keyframes realSteam1 {
                    0% { transform: translate3d(0, 0, 0) scaleX(1) rotate(0deg); opacity: 0; }
                    25% { opacity: 0.6; }
                    60% { transform: translate3d(0, -16px, 0) scaleX(1.3) rotate(-3deg); opacity: 0.3; }
                    100% { transform: translate3d(0, -32px, 0) scaleX(1.7) rotate(5deg); opacity: 0; }
                }
                @keyframes realSteam2 {
                    0% { transform: translate3d(0, 0, 0) scaleX(1) rotate(0deg); opacity: 0; }
                    25% { opacity: 0.7; }
                    60% { transform: translate3d(0, -20px, 0) scaleX(1.4) rotate(4deg); opacity: 0.35; }
                    100% { transform: translate3d(0, -36px, 0) scaleX(1.9) rotate(-6deg); opacity: 0; }
                }
                @keyframes realSteam3 {
                    0% { transform: translate3d(0, 0, 0) scaleX(1) rotate(0deg); opacity: 0; }
                    25% { opacity: 0.55; }
                    60% { transform: translate3d(0, -14px, 0) scaleX(1.2) rotate(-4deg); opacity: 0.25; }
                    100% { transform: translate3d(0, -28px, 0) scaleX(1.5) rotate(3deg); opacity: 0; }
                }
                @keyframes coffeeWave {
                    0% { transform: translate3d(0, 0, 0); }
                    50% { transform: translate3d(-25%, -5px, 0); }
                    100% { transform: translate3d(0, 0, 0); }
                }
                @keyframes coffeeWaveSlow {
                    0% { transform: translate3d(-25%, -3px, 0); }
                    50% { transform: translate3d(0, 3px, 0); }
                    100% { transform: translate3d(-25%, -3px, 0); }
                }
                .gpu-accelerated {
                    will-change: transform;
                    backface-visibility: hidden;
                    transform: translateZ(0);
                }
                .animate-real-steam-1 { animation: realSteam1 3.8s ease-out infinite; }
                .animate-real-steam-2 { animation: realSteam2 4.5s ease-out infinite 0.7s; }
                .animate-real-steam-3 { animation: realSteam3 4.1s ease-out infinite 1.5s; }
                .animate-coffee-wave { animation: coffeeWave 12s ease-in-out infinite; }
                .animate-coffee-wave-slow { animation: coffeeWaveSlow 16s ease-in-out infinite; }
            `}</style>

            {/* Resplandor ambiental acelerado */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-36 bg-[#8c6756]/15 rounded-full blur-[90px] pointer-events-none gpu-accelerated"></div>

            {/* Contenedor Cristal Apple Glass */}
            <div className="bg-white/60 backdrop-blur-3xl rounded-[3rem] border border-white/90 p-8 sm:p-12 shadow-[0_32px_70px_-15px_rgba(0,0,0,0.08)] text-[#382320] relative z-10 overflow-hidden group">
                
                {/* Olas de Café Líquido Aceleradas por GPU */}
                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-[3rem]">
                    <svg className="absolute -bottom-1 left-0 w-[200%] h-40 opacity-20 animate-coffee-wave gpu-accelerated" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M0,40 C150,90 350,-20 500,40 C650,100 900,10 1200,50 L1200,120 L0,120 Z" fill="#382320"></path>
                    </svg>
                    <svg className="absolute -bottom-3 left-0 w-[200%] h-36 opacity-15 animate-coffee-wave-slow gpu-accelerated" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M0,20 C200,-30 400,70 600,15 C800,-30 1000,50 1200,10 L1200,120 L0,120 Z" fill="#8c6756"></path>
                    </svg>
                </div>

                {/* Encabezado con Icono Taza de Café y Humo */}
                <div className="relative z-10 flex items-center gap-4 mb-8">
                    
                    <div className="relative">
                        {/* Hilos Curvos de Humo Acelerados por GPU */}
                        <svg className="absolute -top-7 left-1/2 -translate-x-1/2 w-12 h-10 pointer-events-none z-20 overflow-visible" viewBox="0 0 50 50">
                            <path d="M15,45 Q10,30 20,20 T15,0" fill="none" stroke="rgba(140,103,86,0.5)" strokeWidth="2.5" strokeLinecap="round" className="animate-real-steam-1 gpu-accelerated" />
                            <path d="M25,45 Q32,30 22,18 T28,0" fill="none" stroke="rgba(78,54,46,0.6)" strokeWidth="3" strokeLinecap="round" className="animate-real-steam-2 gpu-accelerated" />
                            <path d="M35,45 Q30,32 38,22 T32,0" fill="none" stroke="rgba(140,103,86,0.5)" strokeWidth="2.5" strokeLinecap="round" className="animate-real-steam-3 gpu-accelerated" />
                        </svg>

                        <div className="w-14 h-14 rounded-2xl bg-white/80 backdrop-blur-md border border-white flex items-center justify-center text-[#8c6756] shadow-sm relative z-10">
                            <Coffee size={28} />
                        </div>
                    </div>

                    <div>
                        <span className="text-[11px] font-extrabold text-stone-500 uppercase tracking-widest block leading-tight font-display">
                            MIS PUNTOS ACUMULADOS
                        </span>
                        <h2 className="text-4xl font-display font-black text-[#382320] leading-none mt-1 tracking-tight">
                            {puntos} <span className="text-sm font-bold text-[#8c6756]">pts</span>
                        </h2>
                    </div>
                </div>

                {/* Linea de Progreso Calibrada */}
                <div className="relative z-10 px-8 sm:px-12 pb-6">
                    <div className="relative">
                        <div className="relative h-3 bg-stone-200/60 backdrop-blur-md rounded-full overflow-hidden border border-white/80 shadow-2xs">
                            <div
                                className="h-full bg-gradient-to-r from-[#4e362e] to-[#382320] transition-all duration-700 rounded-full shadow-xs"
                                style={{ width: `${porcentaje}%` }}
                            />
                        </div>
                        
                        <div className="absolute top-[-3px] left-0 right-0 w-full pointer-events-none">
                            {recompensas.map((rec, index) => {
                                const total = recompensas.length;
                                const posPercent = total > 1 ? (index / (total - 1)) * 100 : 50;
                                const alcanzado = puntos >= rec.puntos_requeridos;

                                return (
                                    <div 
                                        key={rec.id} 
                                        className="absolute flex flex-col items-center transform -translate-x-1/2"
                                        style={{ left: `${posPercent}%` }}
                                    >
                                        <div className={`w-4 h-4 rounded-full border-2 transition-all shadow-xs ${alcanzado ? 'bg-[#382320] border-white' : 'bg-stone-300 border-white'}`} />
                                        <div className="mt-2 text-center w-28">
                                            <p className="text-[#382320] text-xs font-display font-extrabold leading-tight truncate">
                                                {rec.nombre_producto || rec.nombre}
                                            </p>
                                            <span className="text-stone-500 text-[10px] font-extrabold block font-display mt-0.5 font-mono">
                                                {rec.puntos_requeridos} pts
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
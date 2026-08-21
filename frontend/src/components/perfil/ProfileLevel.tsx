interface Props {
    puntos: number;
}

export default function ProfileLevel({ puntos }: Props) {
    const niveles = [
        { nombre: "Bronce", puntos: 0 },
        { nombre: "Plata", puntos: 1000 },
        { nombre: "Oro", puntos: 2000 }
    ];

    let actual = niveles[0];
    let siguiente = niveles[1];

    if (puntos >= 2000) {
        actual = niveles[2];
        siguiente = niveles[2];
    } else if (puntos >= 1000) {
        actual = niveles[1];
        siguiente = niveles[2];
    }

    const porcentaje =
        siguiente.puntos === actual.puntos
            ? 100
            : ((puntos - actual.puntos) / (siguiente.puntos - actual.puntos)) * 100;

    const faltan = Math.max(siguiente.puntos - puntos, 0);

    return (
        <div className="mt-8 bg-white rounded-[2.5rem] border border-slate-100 p-8 sm:p-10 shadow-sm text-[#382320] animate-fade-in">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#382320] font-display tracking-tight">
                        Nivel de Membresía: <span className="text-[#8c6756] font-black">{actual.nombre}</span>
                    </h2>
                    <p className="text-stone-500 text-xs mt-1 font-medium">
                        Continúa acumulando puntos en tus compras para desbloquear mayores recompensas.
                    </p>
                </div>
                <div className="bg-[#8c6756]/15 border border-[#8c6756]/30 text-[#8c6756] font-bold px-5 py-2.5 rounded-full text-xs flex items-center gap-2">
                    Level Status: {actual.nombre}
                </div>
            </div>

            <div className="mt-6">
                <div className="h-3 bg-stone-100 rounded-full overflow-hidden p-0.5 border border-stone-200">
                    <div
                        className="h-full bg-gradient-to-r from-[#8c6756] to-[#4e362e] rounded-full transition-all duration-700 shadow-xs"
                        style={{ width: `${Math.min(porcentaje, 100)}%` }}
                    />
                </div>

                <div className="flex justify-between text-xs font-bold text-stone-500 mt-3">
                    <span>Nivel {actual.nombre} ({actual.puntos} pts)</span>
                    <span>Nivel {siguiente.nombre} ({siguiente.puntos} pts)</span>
                </div>
            </div>

            {actual.nombre !== "Oro" && (
                <div className="mt-6 bg-stone-50 border border-stone-200/80 rounded-2xl p-4 text-xs text-stone-700 flex items-center justify-between font-medium">
                    <span>Te faltan <strong className="text-[#8c6756] font-extrabold">{faltan} puntos</strong> para alcanzar el nivel <strong className="text-[#382320] font-bold">{siguiente.nombre}</strong>.</span>
                </div>
            )}
        </div>
    );
}
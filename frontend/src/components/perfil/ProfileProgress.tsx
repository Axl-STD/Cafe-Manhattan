interface Props {
    puntos: number;
}

export default function ProfileProgress({ puntos }: Props) {

    const niveles = [
        {
            nombre: "Bronce",
            puntos: 0
        },
        {
            nombre: "Plata",
            puntos: 1000
        },
        {
            nombre: "Oro",
            puntos: 2000
        }
    ];

    let nivelActual = niveles[0];
    let siguienteNivel = niveles[1];

    if (puntos >= 2000) {
        nivelActual = niveles[2];
        siguienteNivel = niveles[2];
    } else if (puntos >= 1000) {
        nivelActual = niveles[1];
        siguienteNivel = niveles[2];
    }

    const progreso =
        siguienteNivel.puntos === nivelActual.puntos
            ? 100
            : ((puntos - nivelActual.puntos) /
                  (siguienteNivel.puntos - nivelActual.puntos)) *
              100;

    const faltan = Math.max(
        siguienteNivel.puntos - puntos,
        0
    );

    return (

        <div className="mt-10 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10">

            <div className="flex justify-between items-center">

                <div>

                    <h2 className="text-3xl font-display font-bold text-white">

                        Nivel del Cliente

                    </h2>

                    <p className="text-white/70 mt-2">

                        Actualmente perteneces al nivel

                    </p>

                </div>

                <div className="bg-[#6F4E37] text-white px-6 py-3 rounded-full font-semibold">

                    {nivelActual.nombre}

                </div>

            </div>

            <div className="mt-10">

                <div className="h-3 rounded-full bg-white/20 overflow-hidden">

                    <div
                        className="h-full bg-[#6F4E37] transition-all duration-700"
                        style={{
                            width: `${Math.min(progreso,100)}%`
                        }}
                    />

                </div>

                <div className="flex justify-between text-white/80 mt-4">

                    <span>

                        {nivelActual.nombre}

                    </span>

                    <span>

                        {siguienteNivel.nombre}

                    </span>

                </div>

            </div>

            {nivelActual.nombre !== "Oro" && (

                <div className="mt-8 bg-white/10 rounded-2xl p-6">

                    <h3 className="text-white text-xl font-semibold">

                        Próximo objetivo

                    </h3>

                    <p className="text-white/80 mt-3">

                        Te faltan

                        <span className="font-bold text-white">

                            {" "} {faltan} puntos {" "}

                        </span>

                        para alcanzar el nivel

                        <span className="font-bold text-white">

                            {" "} {siguienteNivel.nombre}

                        </span>.

                    </p>

                </div>

            )}

        </div>

    );

}
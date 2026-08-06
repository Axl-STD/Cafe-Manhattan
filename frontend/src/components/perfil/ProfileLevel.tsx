interface Props{

    puntos:number;

}

export default function ProfileLevel({

    puntos

}:Props){

    const niveles=[

        {

            nombre:"Bronce",

            puntos:0

        },

        {

            nombre:"Plata",

            puntos:1000

        },

        {

            nombre:"Oro",

            puntos:2000

        }

    ];

    let actual=niveles[0];

    let siguiente=niveles[1];

    if(puntos>=2000){

        actual=niveles[2];

        siguiente=niveles[2];

    }

    else if(puntos>=1000){

        actual=niveles[1];

        siguiente=niveles[2];

    }

    const porcentaje=

    siguiente.puntos===actual.puntos

    ?100

    :((puntos-actual.puntos)/(siguiente.puntos-actual.puntos))*100;

    const faltan=Math.max(

        siguiente.puntos-puntos,

        0

    );

    return(

        <div className="mt-10 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10">

            <div className="text-center">

                <h2 className="text-3xl font-display font-bold text-white">

                    Nivel del Cliente

                </h2>

                <p className="text-5xl font-display font-bold text-white mt-6">

                    {actual.nombre}

                </p>

                <p className="text-white/70 mt-3">

                    Continúa comprando para desbloquear más beneficios.

                </p>

            </div>

            <div className="mt-10">

                <div className="h-3 bg-white/20 rounded-full overflow-hidden">

                    <div

                        className="h-full bg-[#6F4E37] transition-all duration-700"

                        style={{

                            width:`${Math.min(porcentaje,100)}%`

                        }}

                    />

                </div>

                <div className="flex justify-between text-white mt-4">

                    <span>

                        {actual.nombre}

                    </span>

                    <span>

                        {siguiente.nombre}

                    </span>

                </div>

            </div>

            {

                actual.nombre!=="Oro" && (

                    <div className="mt-10 bg-white/10 rounded-2xl p-6">

                        <h3 className="text-white text-xl font-semibold">

                            Próximo objetivo

                        </h3>

                        <p className="text-white/70 mt-3">

                            Te faltan

                            <span className="font-bold text-white">

                                {" "}

                                {faltan}

                                {" "}

                            </span>

                            puntos para alcanzar el nivel

                            <span className="font-bold text-white">

                                {" "}

                                {siguiente.nombre}

                            </span>.

                        </p>

                    </div>

                )

            }

        </div>

    );

}
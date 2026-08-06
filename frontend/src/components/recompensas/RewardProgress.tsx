interface Props {

    puntos:number;

}

export default function RewardProgress({ puntos }:Props){

    const porcentaje=Math.min((puntos/2300)*100,100);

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

            <div className="mt-10">

                <div className="relative h-3 bg-white/20 rounded-full overflow-hidden">

                    <div

                        className="h-full bg-[#6F4E37] transition-all duration-700"

                        style={{

                            width:`${porcentaje}%`

                        }}

                    />

                </div>

                <div className="flex justify-between mt-6">

                    <div className="text-center">

                        <div className="w-6 h-6 rounded-full bg-[#6F4E37] mx-auto"></div>

                        <p className="text-white mt-3">

                            Espresso

                        </p>

                        <small className="text-white/70">

                            100 pts

                        </small>

                    </div>

                    <div className="text-center">

                        <div className="w-6 h-6 rounded-full bg-white/40 mx-auto"></div>

                        <p className="text-white mt-3">

                            Americano

                        </p>

                        <small className="text-white/70">

                            1800 pts

                        </small>

                    </div>

                    <div className="text-center">

                        <div className="w-6 h-6 rounded-full bg-white/40 mx-auto"></div>

                        <p className="text-white mt-3">

                            Croissant

                        </p>

                        <small className="text-white/70">

                            2300 pts

                        </small>

                    </div>

                </div>

            </div>

        </div>

    );

}
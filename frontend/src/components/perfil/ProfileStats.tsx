import { Coffee, Heart, ShoppingBag } from "lucide-react";

interface Props{

    puntos:number;

    favoritos:number;

    pedidos:number;

}

export default function ProfileStats({

    puntos,
    favoritos,
    pedidos

}:Props){

    const cards=[

        {

            titulo:"Puntos Manhattan",

            valor:puntos,

            Icon:Coffee

        },

        {

            titulo:"Productos Favoritos",

            valor:favoritos,

            Icon:Heart

        },

        {

            titulo:"Pedidos Realizados",

            valor:pedidos,

            Icon:ShoppingBag

        }

    ];

    return(

        <div className="grid lg:grid-cols-3 gap-8 mt-10">

            {cards.map((card,index)=>{

                const Icon=card.Icon;

                return(

                    <div

                        key={index}

                        className="bg-white/10 backdrop-blur-xl rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"

                    >

                        <div className="w-20 h-20 rounded-full bg-white/15 flex items-center justify-center mx-auto">

                            <Icon

                                size={34}

                                className="text-white"

                            />

                        </div>

                        <h2 className="text-5xl font-bold text-white mt-6">

                            {card.valor}

                        </h2>

                        <p className="text-white/70 mt-3">

                            {card.titulo}

                        </p>

                    </div>

                )

            })}

        </div>

    )

}
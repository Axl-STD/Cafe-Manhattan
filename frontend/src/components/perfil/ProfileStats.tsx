import { Coffee, Heart, ShoppingBag } from "lucide-react";

interface Props {
    puntos: number;
    favoritos: number;
    pedidos: number;
}

export default function ProfileStats({ puntos, favoritos, pedidos }: Props) {
    const cards = [
        {
            titulo: "Puntos Manhattan",
            valor: puntos,
            Icon: Coffee
        },
        {
            titulo: "Productos Favoritos",
            valor: favoritos,
            Icon: Heart
        },
        {
            titulo: "Pedidos Realizados",
            valor: pedidos,
            Icon: ShoppingBag
        }
    ];

    return (
        <div className="grid md:grid-cols-3 gap-6 mt-8 animate-fade-in">
            {cards.map((card, index) => {
                const Icon = card.Icon;
                return (
                    <div
                        key={index}
                        className="bg-white rounded-[2.5rem] border border-slate-100 p-8 text-center shadow-sm hover:shadow-md transition-all group"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-[#8c6756]/10 text-[#8c6756] flex items-center justify-center mx-auto transition-colors group-hover:bg-[#8c6756]/20">
                            <Icon size={28} />
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-[#382320] mt-4 font-display">
                            {card.valor}
                        </h2>
                        <p className="text-stone-500 mt-1 text-sm font-bold">
                            {card.titulo}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
import { ShoppingBag } from "lucide-react";

interface Pedido {

    id:number;

    producto:string;

    fecha:string;

    total:number;

    estado:string;

}

interface Props{

    pedidos:Pedido[];

}

export default function ProfileActivity({

    pedidos

}:Props){

    return(

        <div className="mt-10 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10">

            <h2 className="text-3xl font-display font-bold text-white mb-10">

                Actividad Reciente

            </h2>

            {pedidos.length===0 ?(

                <div className="text-center py-16">

                    <ShoppingBag

                        size={70}

                        className="mx-auto text-white/40"

                    />

                    <h3 className="text-2xl font-semibold text-white mt-8">

                        Todavía no has realizado pedidos

                    </h3>

                    <p className="text-white/70 mt-4">

                        Cuando realices tu primera compra aparecerá aquí.

                    </p>

                </div>

            ):(
                
                <div className="space-y-6">

                    {pedidos.map((pedido)=>(

                        <div

                            key={pedido.id}

                            className="bg-white/10 rounded-2xl p-6 flex justify-between items-center"

                        >

                            <div>

                                <h3 className="text-white text-xl font-semibold">

                                    {pedido.producto}

                                </h3>

                                <p className="text-white/60 mt-2">

                                    {pedido.fecha}

                                </p>

                            </div>

                            <div className="text-right">

                                <h3 className="text-white font-bold">

                                    Q {pedido.total.toFixed(2)}

                                </h3>

                                <span className="text-white/70">

                                    {pedido.estado}

                                </span>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    )

}
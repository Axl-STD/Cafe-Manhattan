export default function RewardInfo() {
    return (

        <div className="mt-12 bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10">

            <h2 className="text-3xl font-display font-bold text-white text-center mb-10">

                ¿Cómo funciona el programa?

            </h2>

            <div className="grid md:grid-cols-3 gap-8">

                <div className="bg-white/90 rounded-2xl p-8 text-center shadow-lg">

                    <div className="w-16 h-16 rounded-full bg-coffee-900 mx-auto flex items-center justify-center">

                        <span className="text-white text-2xl font-bold">
                            1
                        </span>

                    </div>

                    <h3 className="text-xl font-bold text-coffee-950 mt-6">

                        Realiza tus compras

                    </h3>

                    <p className="text-coffee-700 mt-4">

                        Cada compra realizada suma puntos automáticamente a tu cuenta.

                    </p>

                </div>

                <div className="bg-white/90 rounded-2xl p-8 text-center shadow-lg">

                    <div className="w-16 h-16 rounded-full bg-coffee-900 mx-auto flex items-center justify-center">

                        <span className="text-white text-2xl font-bold">
                            2
                        </span>

                    </div>

                    <h3 className="text-xl font-bold text-coffee-950 mt-6">

                        Acumula puntos

                    </h3>

                    <p className="text-coffee-700 mt-4">

                        Cada Q1 consumido equivale a 10 puntos Manhattan.

                    </p>

                </div>

                <div className="bg-white/90 rounded-2xl p-8 text-center shadow-lg">

                    <div className="w-16 h-16 rounded-full bg-coffee-900 mx-auto flex items-center justify-center">

                        <span className="text-white text-2xl font-bold">
                            3
                        </span>

                    </div>

                    <h3 className="text-xl font-bold text-coffee-950 mt-6">

                        Canjea tus beneficios

                    </h3>

                    <p className="text-coffee-700 mt-4">

                        Utiliza tus puntos para obtener bebidas y productos seleccionados.

                    </p>

                </div>

            </div>

        </div>

    );
}
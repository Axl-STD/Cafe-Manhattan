export default function RewardInfo() {
    return (

        <div className="mt-12 bg-white/50 backdrop-blur-2xl rounded-[2.5rem] border border-white/80 shadow-xl p-10">
            <h2 className="text-3xl font-display font-bold text-coffee-950 text-center mb-10">
                ¿Cómo funciona el programa?
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-white/75 backdrop-blur-2xl rounded-2xl p-8 text-center shadow-xl border border-white hover:bg-white transition-all duration-300">
                    <div className="w-16 h-16 rounded-full bg-[#36221c] mx-auto flex items-center justify-center shadow-md">
                        <span className="text-white text-2xl font-bold">1</span>
                    </div>
                    <h3 className="text-xl font-bold text-coffee-950 mt-6">
                        Realiza tus compras
                    </h3>
                </div>

                <div className="bg-white/75 backdrop-blur-2xl rounded-2xl p-8 text-center shadow-xl border border-white hover:bg-white transition-all duration-300">
                    <div className="w-16 h-16 rounded-full bg-[#36221c] mx-auto flex items-center justify-center shadow-md">
                        <span className="text-white text-2xl font-bold">2</span>
                    </div>
                    <h3 className="text-xl font-bold text-coffee-950 mt-6">
                        Acumula puntos
                    </h3>
                </div>

                <div className="bg-white/75 backdrop-blur-2xl rounded-2xl p-8 text-center shadow-xl border border-white hover:bg-white transition-all duration-300">
                    <div className="w-16 h-16 rounded-full bg-[#36221c] mx-auto flex items-center justify-center shadow-md">
                        <span className="text-white text-2xl font-bold">3</span>
                    </div>
                    <h3 className="text-xl font-bold text-coffee-950 mt-6">
                        Canjea tus beneficios
                    </h3>
                </div>
            </div>
        </div>

    );
}
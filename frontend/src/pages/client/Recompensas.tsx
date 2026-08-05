import RewardHeader from "../../components/recompensas/RewardHeader";
import RewardProgress from "../../components/recompensas/RewardProgress";
import RewardCards from "../../components/recompensas/RewardCards";
import RewardInfo from "../../components/recompensas/RewardInfo";

export default function Recompensas() {

    const puntos = 350;

    return (

        <div className="relative flex-grow min-h-screen flex flex-col">

            {/* Fondo */}
            <div className="fixed inset-0 z-0">

                <img

                    src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"

                    className="w-full h-full object-cover"

                    alt="Cafe"

                />

                <div className="absolute inset-0 bg-black/20"></div>

            </div>

            <div className="relative z-10 pt-16 pb-20">

                <div className="max-w-7xl mx-auto px-4">

                    <RewardHeader />

                    <RewardProgress puntos={puntos} />

                    <RewardCards puntosUsuario={puntos} />

                    <RewardInfo />

                </div>

            </div>

        </div>

    );

}
import { Mail, Phone, MapPin } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function ProfileInfo() {

    const { usuario } = useAuth();

    return (

        <div className="bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-10 mt-10">

            <h2 className="text-3xl font-display font-bold text-white mb-10">

                Información Personal

            </h2>

            <div className="grid md:grid-cols-2 gap-10">

                <div className="flex gap-5">

                    <Mail className="text-white mt-1"/>

                    <div>

                        <p className="text-white/60 text-sm">

                            Correo

                        </p>

                        <h3 className="text-white text-xl mt-1">

                            {usuario?.email}

                        </h3>

                    </div>

                </div>

                <div className="flex gap-5">

                    <Phone className="text-white mt-1"/>

                    <div>

                        <p className="text-white/60 text-sm">

                            Teléfono

                        </p>

                        <h3 className="text-white text-xl mt-1">

                            {usuario?.telefono || "No registrado"}

                        </h3>

                    </div>

                </div>

                <div className="flex gap-5 md:col-span-2">

                    <MapPin className="text-white mt-1"/>

                    <div>

                        <p className="text-white/60 text-sm">

                            Dirección

                        </p>

                        <h3 className="text-white text-xl mt-1">

                            {usuario?.direccion || "No registrada"}

                        </h3>

                    </div>

                </div>

            </div>

        </div>

    );

}
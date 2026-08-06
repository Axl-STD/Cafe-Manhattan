import { useEffect, useState } from "react";
import { AlertCircle, Search, ClipboardList } from "lucide-react";
import api from "../../api/axios";

interface RegistroBitacora {
  id: number;
  accion: string;
  detalle: string;
  created_at: string;
  admin: string;
}

export default function AdminBitacora() {
  const [bitacora, setBitacora] = useState<RegistroBitacora[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    cargarBitacora();
  }, []);

  const cargarBitacora = async () => {
    try {
      setCargando(true);
      setError("");

      const { data } = await api.get("/admin/bitacora");

      setBitacora(data);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
        "Error al cargar la bitácora."
      );
    } finally {
      setCargando(false);
    }
  };

  const registrosFiltrados = bitacora.filter((registro) => {
    const texto = busqueda.toLowerCase();

    return (
      registro.admin?.toLowerCase().includes(texto) ||
      registro.accion?.toLowerCase().includes(texto) ||
      registro.detalle?.toLowerCase().includes(texto)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">

      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Bitácora del Sistema
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Historial de acciones realizadas por los administradores.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        <div className="p-4 border-b border-gray-100">

          <div className="relative max-w-md">

            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>

            <input
              type="text"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setError("");
              }}
              placeholder="Buscar acción o administrador..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-coffee-500 focus:border-coffee-500 sm:text-sm"
            />

          </div>

        </div>

        <div className="overflow-x-auto">

          {cargando ? (

            <div className="text-center py-10 text-gray-500">
              Cargando bitácora...
            </div>

          ) : (

            <table className="w-full text-left border-collapse">

              <thead>

                <tr className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">

                  <th className="px-6 py-4 font-medium">
                    Fecha
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Administrador
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Acción
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Detalle
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100 text-sm">

                {registrosFiltrados.length > 0 ? (

                  registrosFiltrados.map((registro) => (

                    <tr
                      key={registro.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >

                      <td className="px-6 py-4 text-gray-500">
                        {new Date(registro.created_at).toLocaleString()}
                      </td>

                      <td className="px-6 py-4 font-medium text-gray-900">
                        {registro.admin}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-2 rounded-full bg-coffee-50 px-3 py-1 text-coffee-700 font-medium">
                          <ClipboardList size={14} />
                          {registro.accion}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {registro.detalle}
                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>

                    <td
                      colSpan={4}
                      className="text-center py-12 text-gray-500"
                    >
                      No existen registros en la bitácora.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          )}

        </div>

      </div>

    </div>
  );
}
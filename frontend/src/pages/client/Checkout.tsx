import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Banknote, CheckCircle, Loader2, Star, MapPin, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';

export default function Checkout() {
  const [metodoPago, setMetodoPago] = useState<'tarjeta' | 'efectivo'>('tarjeta');
  const [canjearPuntos, setCanjearPuntos] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [exitoInfo, setExitoInfo] = useState<{ id: number, estado: string } | null>(null);
  const { total, items, limpiarCarrito } = useCart();
  const navigate = useNavigate();

  // Estados cargados del backend
  const [puntosDisponibles, setPuntosDisponibles] = useState(0);
  const [direcciones, setDirecciones] = useState<any[]>([]);
  const [direccionSeleccionada, setDireccionSeleccionada] = useState<number | null>(null);
  const [nuevaDireccion, setNuevaDireccion] = useState('');
  const [mostrandoNuevaDireccion, setMostrandoNuevaDireccion] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/cliente/perfil');
        setPuntosDisponibles(res.data.puntos || 0);
        setDirecciones(res.data.direcciones || []);
        if (res.data.direcciones?.length > 0) {
          setDireccionSeleccionada(res.data.direcciones.find((d: any) => d.es_principal)?.id || res.data.direcciones[0].id);
        }
      } catch (err) {
        console.error("Error al cargar datos de checkout", err);
      } finally {
        setCargandoDatos(false);
      }
    };
    fetchData();
  }, []);

  const descuentoPuntos = canjearPuntos ? Math.min(15.00, total) : 0;
  const totalFinal = Math.max(0, total - descuentoPuntos);

  // Datos de tarjeta
  const [numero, setNumero] = useState('');
  const [nombre, setNombre] = useState('');
  const [expiracion, setExpiracion] = useState('');
  const [cvc, setCvc] = useState('');

  const handleProcesar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!direccionSeleccionada) {
      alert("Por favor selecciona o agrega una dirección de envío.");
      return;
    }
    
    setProcesando(true);
    try {
      const payload = {
        items: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
        direccion_id: direccionSeleccionada,
        metodo_pago: metodoPago,
        puntos_a_canjear: canjearPuntos ? 100 : 0,
        tarjeta: metodoPago === 'tarjeta' ? { numero, cvv: cvc, vencimiento: expiracion } : undefined
      };
      
      const res = await api.post('/pedidos', payload);
      setExitoInfo({ id: res.data.id, estado: res.data.estado });
      limpiarCarrito();
      setTimeout(() => navigate('/'), 4000);
    } catch (err: any) {
      alert(err.response?.data?.error || "Error al procesar el pago");
    } finally {
      setProcesando(false);
    }
  };

  if (exitoInfo) {
    return (
      <div className="flex-grow flex items-center justify-center bg-cream min-h-[80vh]">
        <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl border border-coffee-100 text-center animate-fade-in max-w-md w-full relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-green-500"></div>
          <CheckCircle size={96} className="text-green-500 mx-auto mb-6 drop-shadow-md animate-slow-zoom" />
          <h2 className="text-3xl font-display font-bold text-coffee-950 mb-2">¡Gracias por tu compra!</h2>
          <p className="text-coffee-700 mb-2 text-lg">Tu pedido <strong className="text-coffee-900">#{exitoInfo.id}</strong> está <strong className="bg-coffee-100 px-2 py-1 rounded text-coffee-800">{exitoInfo.estado}</strong>.</p>
          <p className="text-coffee-500 mb-8 text-sm">Podrás darle seguimiento a tu pedido en la página en todo momento.</p>
          <div className="w-12 h-12 border-4 border-coffee-200 border-t-coffee-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm text-coffee-400 font-medium">Redirigiendo a la página principal...</p>
        </div>
      </div>
    );
  }

  if (cargandoDatos) {
    return <div className="flex-grow flex items-center justify-center min-h-[50vh]"><Loader2 className="animate-spin text-coffee-500" size={48} /></div>;
  }

  // Formatear número de tarjeta
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i=0, len=match.length; i<len; i+=4) {
      parts.push(match.substring(i, i+4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiracion = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) return `${v.substring(0,2)}/${v.substring(2,4)}`;
    return v;
  };

  return (
    <div className="flex-grow bg-cream py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl font-display font-bold text-coffee-950 mb-4">Finalizar Compra</h1>
          <p className="text-coffee-600 text-lg">Estás a un paso de disfrutar tu pedido.</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Formulario de Pago */}
          <div className="lg:col-span-3 bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl border border-coffee-100 animate-slide-up">
            
            {/* DIRECCIÓN DE ENVÍO */}
            <h2 className="text-2xl font-bold text-coffee-900 mb-6 flex items-center gap-2">
              <MapPin className="text-coffee-600" /> Dirección de Entrega
            </h2>
            <div className="mb-10 space-y-4">
              {direcciones.map(dir => (
                <label key={dir.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${direccionSeleccionada === dir.id ? 'border-coffee-600 bg-coffee-50' : 'border-gray-100 bg-gray-50 hover:border-coffee-300'}`}>
                  <input type="radio" name="direccion" className="w-5 h-5 text-coffee-600 focus:ring-coffee-500 border-gray-300" checked={direccionSeleccionada === dir.id} onChange={() => setDireccionSeleccionada(dir.id)} />
                  <span className="flex-grow font-medium text-coffee-900">{dir.direccion}</span>
                  {dir.es_principal && <span className="bg-coffee-200 text-coffee-800 text-xs px-2 py-1 rounded-full font-bold">Principal</span>}
                </label>
              ))}
              
              {!mostrandoNuevaDireccion ? (
                <button type="button" onClick={() => setMostrandoNuevaDireccion(true)} className="flex items-center gap-2 text-coffee-600 font-bold hover:text-coffee-800 transition-colors p-2">
                  <Plus size={20} /> Agregar nueva dirección
                </button>
              ) : (
                <div className="flex gap-2 animate-fade-in">
                  <input type="text" className="flex-grow bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-coffee-500" placeholder="Ej. 5ta Avenida 12-40 Zona 1..." value={nuevaDireccion} onChange={(e) => setNuevaDireccion(e.target.value)} />
                  <button type="button" onClick={async () => {
                    if(!nuevaDireccion.trim()) return;
                    try {
                      const res = await api.post('/cliente/direcciones', { direccion: nuevaDireccion });
                      setDirecciones([...direcciones, res.data]);
                      setDireccionSeleccionada(res.data.id);
                      setMostrandoNuevaDireccion(false);
                      setNuevaDireccion('');
                    } catch(err) { alert("Error al agregar dirección"); }
                  }} className="bg-coffee-800 text-white px-6 rounded-xl font-bold hover:bg-coffee-900 transition-colors">Guardar</button>
                </div>
              )}
            </div>

            <h2 className="text-2xl font-bold text-coffee-900 mb-8 flex items-center gap-2">
              <CreditCard className="text-coffee-600" /> Método de Pago
            </h2>
            
            <div className="flex gap-4 mb-10">
              <button 
                type="button"
                onClick={() => setMetodoPago('tarjeta')}
                className={`flex-1 py-5 px-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-300 ${metodoPago === 'tarjeta' ? 'border-coffee-600 bg-coffee-50/80 text-coffee-900 shadow-md transform scale-[1.02]' : 'border-gray-100 bg-gray-50 text-gray-400 hover:border-coffee-300 hover:text-coffee-600'}`}
              >
                <CreditCard size={32} />
                <span className="font-bold">Tarjeta de Crédito</span>
              </button>
              <button 
                type="button"
                onClick={() => setMetodoPago('efectivo')}
                className={`flex-1 py-5 px-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-300 ${metodoPago === 'efectivo' ? 'border-coffee-600 bg-coffee-50/80 text-coffee-900 shadow-md transform scale-[1.02]' : 'border-gray-100 bg-gray-50 text-gray-400 hover:border-coffee-300 hover:text-coffee-600'}`}
              >
                <Banknote size={32} />
                <span className="font-bold">Efectivo al Recibir</span>
              </button>
            </div>

            <form onSubmit={handleProcesar} className="space-y-6">
              {metodoPago === 'tarjeta' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <label className="block text-sm font-bold text-coffee-900 mb-2">Número de Tarjeta</label>
                    <input type="text" required maxLength={19} className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors" placeholder="0000 0000 0000 0000" value={numero} onChange={(e) => setNumero(formatCardNumber(e.target.value))} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-coffee-900 mb-2">Nombre del Titular</label>
                    <input type="text" required className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors uppercase" placeholder="JUAN PÉREZ" value={nombre} onChange={(e) => setNombre(e.target.value)} />
                  </div>
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <label className="block text-sm font-bold text-coffee-900 mb-2">Expiración</label>
                      <input type="text" required maxLength={5} className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors" placeholder="MM/YY" value={expiracion} onChange={(e) => setExpiracion(formatExpiracion(e.target.value))} />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-bold text-coffee-900 mb-2">CVC</label>
                      <input type="password" required maxLength={4} className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-coffee-500 focus:bg-white transition-colors tracking-widest" placeholder="•••" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))} />
                    </div>
                  </div>
                </div>
              )}

              {metodoPago === 'efectivo' && (
                <div className="bg-coffee-50/80 p-8 rounded-2xl border border-coffee-200 animate-fade-in text-center">
                  <Banknote size={48} className="mx-auto text-coffee-500 mb-4" />
                  <h3 className="text-xl font-bold text-coffee-900 mb-2">Pago contra entrega</h3>
                  <p className="text-coffee-700">Pagarás en efectivo al momento de recibir tu pedido. Por favor, intenta tener el monto exacto para facilitar el cambio.</p>
                </div>
              )}

              <div className="pt-6 border-t border-gray-100 mt-8">
                <button type="submit" disabled={procesando} className={`w-full bg-coffee-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition-all shadow-lg hover:shadow-xl flex justify-center items-center gap-3 active:scale-[0.98] ${procesando ? 'opacity-80 cursor-wait' : ''}`}>
                  {procesando ? <Loader2 className="animate-spin" size={24} /> : <CreditCard size={24} />}
                  {procesando ? 'Procesando el Pago...' : `Confirmar y Pagar Q${totalFinal.toFixed(2)}`}
                </button>
              </div>
            </form>
          </div>

          {/* Mini-tarjeta visual y Resumen */}
          <div className="lg:col-span-2 flex flex-col gap-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            
            {metodoPago === 'tarjeta' ? (
              <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden transform transition-all duration-500 hover:scale-[1.02] h-56 flex flex-col justify-between border border-gray-700">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full -mr-16 -mt-16 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full -ml-12 -mb-12 pointer-events-none"></div>
                
                <div className="flex justify-between items-center relative z-10">
                  <div className="w-12 h-9 bg-gradient-to-r from-yellow-200 to-yellow-500 rounded-md opacity-90 shadow-sm"></div>
                  <div className="text-xl font-bold italic opacity-70 tracking-widest font-display">MANHATTAN</div>
                </div>

                <div className="relative z-10">
                  <div className="text-2xl tracking-widest font-mono mb-4 shadow-sm text-gray-100">
                    {numero || '•••• •••• •••• ••••'}
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-[10px] opacity-60 mb-1 uppercase tracking-wider">Titular de la tarjeta</div>
                      <div className="font-medium tracking-wide uppercase truncate w-48 text-sm">{nombre || 'NOMBRE COMPLETO'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] opacity-60 mb-1 uppercase tracking-wider">Vence</div>
                      <div className="font-medium tracking-wider text-sm">{expiracion || 'MM/YY'}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
               <div className="bg-gradient-to-br from-coffee-700 to-coffee-900 rounded-3xl p-8 text-white shadow-xl flex flex-col items-center justify-center h-56 text-center border border-coffee-600">
                 <Banknote size={48} className="mb-4 opacity-80" />
                 <h3 className="text-xl font-bold mb-2">Pago en Efectivo</h3>
                 <p className="text-coffee-200 text-sm">Recuerda pedir tu factura al repartidor.</p>
               </div>
            )}

            <div className="bg-white p-8 rounded-[2rem] shadow-lg border border-coffee-100">
               <h3 className="text-xl font-bold text-coffee-900 mb-6 flex items-center justify-between">
                 Resumen de Pago
                 <span className="text-sm font-normal text-coffee-500 bg-coffee-50 px-3 py-1 rounded-full">Seguro</span>
               </h3>
               
               <div className="space-y-4 mb-6">
                 <div className="flex justify-between text-coffee-700">
                   <span>Subtotal</span>
                   <span>Q{total.toFixed(2)}</span>
                 </div>
                 
                 {puntosDisponibles >= 100 && (
                   <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                     <label className="flex items-start gap-3 cursor-pointer">
                       <input 
                         type="checkbox" 
                         className="mt-1 w-4 h-4 text-coffee-600 rounded border-gray-300 focus:ring-coffee-500"
                         checked={canjearPuntos}
                         onChange={(e) => setCanjearPuntos(e.target.checked)}
                       />
                       <div>
                         <span className="font-bold text-coffee-900 flex items-center gap-1">
                           <Star size={16} className="text-yellow-500" fill="currentColor"/> Canjear Puntos
                         </span>
                         <p className="text-xs text-coffee-600 mt-1">Usar 100 de tus {puntosDisponibles} puntos por Q15.00 de descuento.</p>
                       </div>
                     </label>
                   </div>
                 )}

                 {canjearPuntos && (
                   <div className="flex justify-between text-green-600 font-bold">
                     <span>Descuento Puntos</span>
                     <span>-Q{descuentoPuntos.toFixed(2)}</span>
                   </div>
                 )}
                 <div className="flex justify-between text-coffee-700">
                   <span>Envío</span>
                   <span className="text-green-600 font-medium">Q0.00</span>
                 </div>
               </div>

               <div className="border-t-2 border-dashed border-gray-200 pt-6">
                 <div className="flex justify-between items-end">
                   <span className="text-lg font-bold text-coffee-900">Total</span>
                   <span className="text-3xl font-display font-bold text-coffee-600">Q{totalFinal.toFixed(2)}</span>
                 </div>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

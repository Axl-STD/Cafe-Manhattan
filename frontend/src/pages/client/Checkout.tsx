import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { CreditCard, Banknote, CheckCircle, Loader2, Star, MapPin, Plus, Gift, X, Coffee, ShoppingBag, Tag, Wifi } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { formatFechaGT } from '../../utils/date';

export default function Checkout() {
  const { usuario } = useAuth();
  const [metodoPago, setMetodoPago] = useState<'tarjeta' | 'efectivo'>('tarjeta');
  const [procesando, setProcesando] = useState(false);
  const [pagoEstado, setPagoEstado] = useState<'idle' | 'banco' | 'autorizando' | 'exito'>('idle');
  const [exitoInfo, setExitoInfo] = useState<{ id: number, estado: string, montoPaid: number } | null>(null);
  const { total, items, agregarAlCarrito, limpiarCarrito, subtotal, descuentoPromocion, promocionAplicada, removerPromocion } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // ── Tarea 2D.5: estados de validación de geolocalización ─────────────────
  const [gpsLat, setGpsLat] = useState<number | null>(null);
  const [gpsLng, setGpsLng] = useState<number | null>(null);
  const [zonaValida, setZonaValida] = useState<boolean | null>(null);   // null = pendiente
  const [validandoZona, setValidandoZona] = useState(false);
  const [mensajeZona, setMensajeZona] = useState('');
  // ── Tarea 2D.6: usar coordenadas GPS como dirección de envío ──────────────
  const [usarUbicacionActual, setUsarUbicacionActual] = useState(false);
  const [direccionReferencia, setDireccionReferencia] = useState('');

  // ── ESTADOS DE PUNTOS Y RECOMPENSAS ──────────────────────────────────────────
  const recompensaNombreInicial = location.state?.recompensaNombre || '';
  const puntosRequeridos = location.state?.puntosRequeridos || 0;
  const recompensaIdInicial = location.state?.recompensaId || null;
  const [recompensaId, setRecompensaId] = useState<number | null>(recompensaIdInicial);
  const [puntosACanjear, setPuntosACanjear] = useState(puntosRequeridos);
  const [recompensaActiva, setRecompensaActiva] = useState<string | null>(recompensaNombreInicial);

  const [mostrarModalPuntos, setMostrarModalPuntos] = useState(false);
  const [modalMostradoInicialmente, setModalMostradoInicialmente] = useState(false);
  const [recompensas, setRecompensas] = useState<any[]>([]);

  const [puntosDisponibles, setPuntosDisponibles] = useState(0);
  const [direcciones, setDirecciones] = useState<any[]>([]);
  const [direccionSeleccionada, setDireccionSeleccionada] = useState<number | null>(null);
  const [nuevaDireccion, setNuevaDireccion] = useState('');
  const [mostrandoNuevaDireccion, setMostrandoNuevaDireccion] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [modalMensaje, setModalMensaje] = useState<string | null>(null);
  // Costo de envío exacto calculado directamente del subtotal
  const costoEnvio = items.length === 0 || subtotal <= 0 ? 0 : subtotal < 25 ? 15 : subtotal < 50 ? 10 : 0;

  if (items.length === 0 && !exitoInfo && !procesando) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <div className="bg-white/80 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white/60 shadow-2xl max-w-md w-full animate-slide-up">
          <div className="w-20 h-20 bg-coffee-50 border border-coffee-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={40} className="text-coffee-700" />
          </div>
          <h2 className="text-3xl font-display font-bold text-coffee-950 mb-3">Carrito Vacío</h2>
          <p className="text-coffee-800 text-sm leading-relaxed mb-8">
            No tienes productos en tu carrito. Por favor agrega deliciosos productos desde el menú antes de proceder al pago.
          </p>
          <Link to="/menu" className="block w-full py-4 bg-[#36221c] text-white font-bold text-base rounded-2xl hover:bg-black transition-all shadow-lg active:scale-95">
            Explorar el Menú
          </Link>
        </div>
      </div>
    );
  }

  const [declinoPuntos, setDeclinoPuntos] = useState(false);

  useEffect(() => {
    api.get('/cliente/perfil')
      .then(res => {
        setPuntosDisponibles(res.data.puntos || 0);
        const dirs = res.data.direcciones || [];
        setDirecciones(dirs);
        if (dirs.length > 0) {
          const principal = dirs.find((d: any) => d.es_principal) || dirs[0];
          setDireccionSeleccionada(principal.id);
          setDireccionReferencia(principal.direccion || '');
          setUsarUbicacionActual(false);
        } else {
          setMostrandoNuevaDireccion(true);
          setUsarUbicacionActual(true);
        }
      })
      .catch(err => console.error("Error obteniendo perfil:", err))
      .finally(() => setCargandoDatos(false));
      
    api.get('/recompensas')
      .then(res => {
          const sorted = res.data.sort((a: any, b: any) => a.puntos_requeridos - b.puntos_requeridos);
          setRecompensas(sorted);
      })
      .catch(err => console.error("Error obteniendo recompensas", err));

    // Validar ubicación GPS de forma opcional sin forzarla sobre direcciones guardadas
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const numLat = pos.coords.latitude;
          const numLng = pos.coords.longitude;
          setGpsLat(numLat);
          setGpsLng(numLng);
          sessionStorage.setItem('checkout_lat', String(numLat));
          sessionStorage.setItem('checkout_lng', String(numLng));
          setValidandoZona(true);
          api.post('/validate-location', { lat: numLat, lng: numLng })
            .then(res => {
              if (res.data.valido) {
                setZonaValida(true);
                setMensajeZona('');
              } else {
                setZonaValida(false);
                setMensajeZona(res.data.mensaje || 'Ubicación fuera del área de cobertura en Santa Lucía Cotzumalguapa.');
              }
            })
            .catch(() => { setZonaValida(true); })
            .finally(() => setValidandoZona(false));
        },
        (err) => {
          console.error("Error consultando geolocalización:", err);
          const lat = sessionStorage.getItem('checkout_lat');
          const lng = sessionStorage.getItem('checkout_lng');
          if (lat && lng) {
            setGpsLat(parseFloat(lat));
            setGpsLng(parseFloat(lng));
          }
          setZonaValida(true);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    } else {
      setZonaValida(true);
    }
  }, []);



  // Calcular el descuento inteligente (Detecta si es % o aplica 10 puntos = Q1)
  let descuentoPorPuntos = 0;
  if (recompensaActiva && !items.some(i => i.es_canje)) {
    const match = recompensaActiva.match(/(\d+)%/);
    if (match) {
      descuentoPorPuntos = subtotal * (Number(match[1]) / 100);
    } else if (puntosACanjear > 0) {
      descuentoPorPuntos = puntosACanjear * 0.10;
    }
  }

  const descuentoRecompensa = Math.min(descuentoPorPuntos, subtotal);
  const montoDescuentoPromo = promocionAplicada ? descuentoPromocion : 0;
  const descuentoTotal = descuentoRecompensa + montoDescuentoPromo;
  const totalFinal = Math.max(subtotal - descuentoTotal + costoEnvio, 0);

  // Datos de tarjeta
  const [numero, setNumero] = useState('');
  const [nombre, setNombre] = useState('');
  const [expiracion, setExpiracion] = useState('');
  const [cvc, setCvc] = useState('');

  const handleProcesar = async (e: React.FormEvent) => {
    e.preventDefault();

    // La dirección de referencia es estrictamente obligatoria
    if (!direccionReferencia.trim()) {
      setModalMensaje("Por favor ingresa una dirección de referencia obligatoria para que el personal de entrega pueda ubicarte.");
      return;
    }
    
    // Validar permiso de ubicación obligatorio antes de realizar/enviar el pedido
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const permStatus = await navigator.permissions.query({ name: 'geolocation' });
        if (permStatus.state === 'denied') {
          setModalMensaje("Permite el acceso a tu ubicación para realizar el pedido.");
          return;
        }
      } catch (err) {
        console.error("Error consultando estado de permisos de ubicación:", err);
      }
    }

    let targetLat = gpsLat || (sessionStorage.getItem('checkout_lat') ? parseFloat(sessionStorage.getItem('checkout_lat')!) : undefined);
    let targetLng = gpsLng || (sessionStorage.getItem('checkout_lng') ? parseFloat(sessionStorage.getItem('checkout_lng')!) : undefined);

    // Si aún no se cuentan con las coordenadas de ubicación, solicitar acceso a la ubicación
    if (!targetLat || !targetLng) {
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 6000, maximumAge: 0 })
        );
        targetLat = pos.coords.latitude;
        targetLng = pos.coords.longitude;
        setGpsLat(targetLat);
        setGpsLng(targetLng);
        sessionStorage.setItem('checkout_lat', String(targetLat));
        sessionStorage.setItem('checkout_lng', String(targetLng));
      } catch (err) {
        setModalMensaje("Permite el acceso a tu ubicación para realizar el pedido.");
        return;
      }
    }

    if (!targetLat || !targetLng) {
      setModalMensaje("Permite el acceso a tu ubicación para realizar el pedido.");
      return;
    }

    let dirId = direccionSeleccionada;

    // Si no hay dirección seleccionada pero ingresó una nueva en el formulario
    if (!dirId && nuevaDireccion.trim()) {
      try {
        const res = await api.post('/cliente/direcciones', { direccion: nuevaDireccion.trim(), es_principal: true });
        setDirecciones(prev => [...prev, res.data]);
        dirId = res.data.id;
        setDireccionSeleccionada(dirId);
        setMostrandoNuevaDireccion(false);
      } catch (err: any) {
        setModalMensaje("Lo sentimos, ocurrió un error al guardar la nueva dirección de envío. Por favor intenta nuevamente.");
        return;
      }
    }

    iniciarProcesoDePago(dirId || undefined, targetLat, targetLng);
  };

  const reproducirSonidoMastercard = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.3, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = ctx.currentTime;
      // Acorde distintivo Mastercard Note 1 & Note 2
      playTone(1318.51, now, 0.35);
      playTone(1975.53, now + 0.12, 0.55);
    } catch (e) {
      console.log("Audio API:", e);
    }
  };

  const iniciarProcesoDePago = async (dirIdTarget?: number, lat?: number, lng?: number) => {
    const dirFinal = dirIdTarget || direccionSeleccionada;
    setProcesando(true);
    
    if (metodoPago === 'tarjeta') {
      try {
        setPagoEstado('banco');
        // Llamada al endpoint backend de simulación de pagos con tarjeta
        const simRes = await api.post('/pagos/simular', {
          tarjeta: { numero, cvv: cvc, vencimiento: expiracion }
        });
        
        if (simRes.data && simRes.data.aprobado) {
          setPagoEstado('autorizando');
          // Sonido icónico de Mastercard al aprobar
          reproducirSonidoMastercard();

          setTimeout(() => {
            setPagoEstado('exito');
            finalizarPedido(dirFinal as number, lat, lng);
          }, 1200);
        } else {
          throw new Error(simRes.data?.error || 'Transacción con tarjeta no aprobada');
        }
      } catch (err: any) {
        console.error("Error en simulación de pago:", err);
        const mensajeError = err.response?.data?.error || err.message || "Los datos de la tarjeta son inválidos";
        setModalMensaje(`Lo sentimos, ${mensajeError}. Lamentamos los inconvenientes.`);
        setPagoEstado('idle');
        setProcesando(false);
      }
    } else {
      reproducirSonidoMastercard();
      finalizarPedido(dirFinal as number, lat, lng);
    }
  };

  const finalizarPedido = async (dirIdTarget?: number, lat?: number, lng?: number) => {
    const dirFinal = dirIdTarget || direccionSeleccionada;
    try {
      const payload: any = {
        items: items.map(i => ({
          producto_id: Number(i.id),
          cantidad: Number(i.cantidad),
          es_canje: !!i.es_canje,
          recompensa_id: i.recompensa_id ? Number(i.recompensa_id) : undefined,
          puntos_requeridos: i.puntos_requeridos ? Number(i.puntos_requeridos) : undefined
        })),
        metodo_pago: metodoPago,
        tarjeta: metodoPago === 'tarjeta' ? { numero, cvv: cvc, vencimiento: expiracion } : undefined
      };

      // Enviar coordenadas GPS, referencia y/o id de dirección guardada
      if (direccionReferencia.trim()) {
        payload.direccion_referencia = direccionReferencia.trim();
      }
      if (lat !== undefined && lng !== undefined) {
        payload.direccion_lat = lat;
        payload.direccion_lng = lng;
      } else if (dirFinal) {
        payload.direccion_id = Number(dirFinal);
      }

      const itemCanje = items.find(i => i.es_canje && i.recompensa_id);
      if (itemCanje) {
        payload.recompensa_id = Number(itemCanje.recompensa_id);
        payload.puntos_a_canjear = Number(itemCanje.puntos_requeridos || 0);
      } else if (recompensaId && Number(puntosACanjear) > 0) {
        payload.recompensa_id = Number(recompensaId);
        payload.puntos_a_canjear = Number(puntosACanjear);
      } else if (promocionAplicada && Number(promocionAplicada.descuento_porcentaje) > 0) {
        payload.promocion_id = Number(promocionAplicada.id);
        payload.descuento_porcentaje = Number(promocionAplicada.descuento_porcentaje);
      }

      const res = await api.post('/pedidos', payload);
      window.dispatchEvent(new Event('stockUpdated'));
      window.dispatchEvent(new CustomEvent('nuevo_pedido_realizado', { detail: res.data }));
      window.dispatchEvent(new Event('nuevo_pedido'));
      try {
        localStorage.setItem('manhattan_nuevo_pedido_ts', String(Date.now()));
      } catch {}
      // Limpiar GPS al confirmar pedido
      sessionStorage.removeItem('checkout_lat');
      sessionStorage.removeItem('checkout_lng');

      setExitoInfo({ id: res.data.id, estado: res.data.estado || 'En preparación', montoPaid: totalFinal });
      limpiarCarrito();
      setProcesando(false);
      setTimeout(() => navigate('/'), 2000);
    } catch (error: any) {
      console.error("Error procesando pago/pedido:", error);
      const mensaje = error.response?.data?.error || error.message || "Hubo un error al procesar tu pago.";
      setModalMensaje(`Lo sentimos, ${mensaje}.`);
      setPagoEstado('idle');
      setProcesando(false);
    }
  };

  const aceptarCanje = (rec: any) => {
    const nombreProd = rec.nombre_producto || rec.nombre || 'Producto Recompensa';
    const recId = rec.recompensa_id || rec.id;
    const prodId = rec.producto_id || rec.id;

    agregarAlCarrito({
      id: Number(prodId),
      nombre: `${nombreProd} (Canje)`,
      precio: 0.01,
      imagen: rec.imagen_url || '',
      cantidad: 1,
      es_canje: true,
      recompensa_id: Number(recId),
      puntos_requeridos: Number(rec.puntos_requeridos)
    });

    setRecompensaId(Number(recId));
    setPuntosACanjear(Number(rec.puntos_requeridos));
    setRecompensaActiva(nombreProd);
    setMostrarModalPuntos(false);
  };

  const declinarCanje = () => {
    setDeclinoPuntos(true);
    setMostrarModalPuntos(false);
  };
  if (exitoInfo) {
    const fechaActual = new Date().toLocaleDateString('es-GT', { day: '2-digit', month: 'long', year: 'numeric' });
    const transaccionId = exitoInfo.id * 482910;

    return (
      <div className="flex-grow flex items-center justify-center min-h-[85vh] p-4 text-[#382320]">
        <div className="bg-white/80 backdrop-blur-3xl p-8 sm:p-10 rounded-[2.5rem] shadow-[0_8px_32px_-4px_rgba(56,35,32,0.12),0_32px_80px_-12px_rgba(140,103,86,0.18)] border border-white/90 text-center animate-slide-up max-w-md w-full relative">

          {/* Icono de Check */}
          <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <CheckCircle size={48} strokeWidth={2.5} />
          </div>

          <h2 className="text-3xl font-extrabold text-[#382320] font-display mb-2 tracking-tight">
            ¡Orden Creada!
          </h2>
          <p className="text-stone-500 text-sm font-medium mb-8">
            Tu pedido fue recibido y está en preparación. Serás redirigido automáticamente...
          </p>

          {/* Detalle del pedido */}
          <div className="space-y-3 mb-8 text-left border-y border-stone-100 py-6 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-bold">Pedido #:</span>
              <span className="text-[#382320] font-black font-mono">{exitoInfo.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-bold">Monto Total:</span>
              <span className="text-[#382320] font-black text-lg font-mono">Q{Number(exitoInfo.montoPaid || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-bold">Fecha:</span>
              <span className="text-[#382320] font-extrabold">{formatFechaGT(new Date())}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-bold">ID Transacción:</span>
              <span className="text-[#382320] font-mono font-bold">{transaccionId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-stone-500 font-bold">Estado:</span>
              <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                {exitoInfo.estado}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="w-full py-4 bg-[#382320] hover:bg-[#4e362e] text-white font-extrabold rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer uppercase tracking-wider text-sm"
          >
            Entendido / Volver al Inicio →
          </button>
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
    <div className="flex-grow bg-[#FAF6F0] py-16 px-4 sm:px-6 lg:px-8 relative text-[#382320]">
      
      {/* Modal de Puntos Interceptado */}
      {mostrarModalPuntos && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xl animate-fade-in overflow-y-auto">
          <div className="bg-white/90 backdrop-blur-3xl rounded-[2.5rem] p-8 sm:p-10 max-w-3xl w-full shadow-[0_32px_64px_-12px_rgba(0,0,0,0.25)] relative animate-slide-up border border-white/70 text-[#382320] my-auto">
            <button onClick={() => setMostrarModalPuntos(false)} className="absolute top-5 right-5 text-stone-500 hover:text-[#382320] bg-stone-100 hover:bg-stone-200 backdrop-blur-md rounded-full p-2 transition-all shadow-xs cursor-pointer">
              <X size={20} />
            </button>
            <div className="text-center mb-6">
              <h3 className="text-3xl font-extrabold text-[#382320] mb-2 font-display">Canjear Recompensas</h3>
              <p className="text-stone-600 text-sm font-medium">Tienes <span className="font-extrabold text-[#382320]">{puntosDisponibles} pts</span>. ¿Deseas usar tus puntos en esta compra?</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8 max-h-[50vh] overflow-y-auto p-2">
              {recompensas.map(prod => {
                const nombreProducto = prod.nombre_producto || prod.nombre || prod.titulo || 'Café Especial';
                const cantidadEnCarrito = items
                    .filter(item => item.id === (prod.producto_id || prod.id))
                    .reduce((acc, item) => acc + item.cantidad, 0);
                const stockDisponibleReal = Math.max(Number(prod.stock || 0) - cantidadEnCarrito, 0);
                const estaAgotada = prod.agotada || stockDisponibleReal <= 0;

                return (
                  <div key={prod.id} className="border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col bg-white">
                    <div className="h-32 bg-stone-100 relative">
                      {prod.imagen_url ? (
                          <img src={prod.imagen_url} alt={nombreProducto} className="w-full h-full object-cover" />
                      ) : (
                          <div className="w-full h-full bg-stone-200 flex items-center justify-center text-stone-500 font-medium">Sin imagen</div>
                      )}
                      <div className="absolute top-2 right-2 bg-[#382320] text-white px-2.5 py-1 rounded-full text-xs font-black shadow-sm border border-[#4e362e]">{prod.puntos_requeridos} pts</div>
                    </div>
                    <div className="p-4 text-center flex flex-col flex-grow">
                      <h4 className="font-extrabold text-[#382320] mb-3 text-sm line-clamp-2">{nombreProducto}</h4>
                      <button 
                        type="button"
                        onClick={() => aceptarCanje(prod)}
                        disabled={puntosDisponibles < prod.puntos_requeridos || estaAgotada}
                        className={`w-full mt-auto py-2.5 rounded-xl text-xs font-bold transition-all ${
                          estaAgotada
                            ? 'bg-stone-100 text-stone-500 cursor-not-allowed border border-stone-200'
                            : puntosDisponibles >= prod.puntos_requeridos 
                              ? 'bg-[#382320] hover:bg-[#4e362e] text-white shadow-sm cursor-pointer active:scale-95' 
                              : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                        }`}
                      >
                        {estaAgotada ? 'No disponible' : puntosDisponibles >= prod.puntos_requeridos ? 'Canjear Recompensa' : 'Bloqueado'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button type="button" onClick={declinarCanje} className="w-full text-stone-500 font-medium py-2 hover:text-[#382320] transition-colors underline cursor-pointer text-sm">
              No gracias, pagar el total completo
            </button>
          </div>
        </div>
      )}

      {procesando && metodoPago === 'tarjeta' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-white/90 backdrop-blur-md animate-fade-in">
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-stone-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-[#382320] rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-[#382320]">
                <CreditCard size={32} className={pagoEstado === 'exito' ? 'text-green-600' : 'animate-pulse'} />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-[#382320] mb-2 font-display">
              {pagoEstado === 'banco' && 'Conectando con pasarela bancaria segura...'}
              {pagoEstado === 'autorizando' && 'Autorizando pago con el banco...'}
              {pagoEstado === 'exito' && '¡Pago Aprobado con Éxito!'}
            </h2>
            <p className="text-stone-500 font-medium text-sm">Procesamiento cifrado SSL de 256 bits. No cierres esta ventana.</p>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl font-display font-extrabold text-[#382320] mb-3">Finalizar Compra</h1>
          <p className="text-[#8c6756] text-base font-semibold">Pasarela de pago 100% segura. Estás a un paso de disfrutar tu pedido.</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Formulario de Pago */}
          <div className="lg:col-span-3 bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-sm border border-slate-100 animate-slide-up">
            
            {/* DIRECCIÓN DE ENVÍO */}
            <h2 className="text-2xl font-extrabold text-[#382320] mb-6 flex items-center gap-2 font-display">
              <MapPin className="text-[#8c6756]" /> Ubicación de Entrega
            </h2>

            <div className="mb-10 space-y-6">
              {/* Indicador de Ubicación actual o Solicitud de Permiso */}
              {!(gpsLat || sessionStorage.getItem('checkout_lat')) ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="text-amber-700 flex-shrink-0" size={18} />
                    <span className="font-bold text-xs">Permite el acceso a tu ubicación para realizar el pedido</span>
                  </div>
                  {mensajeZona && (
                    <p className="text-xs text-red-700 font-semibold">{mensajeZona}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setValidandoZona(true);
                      setMensajeZona('');

                      if (!('geolocation' in navigator)) {
                        setMensajeZona('Tu navegador no admite geolocalización.');
                        setValidandoZona(false);
                        return;
                      }

                      navigator.geolocation.getCurrentPosition(
                        (pos) => {
                          const numLat = pos.coords.latitude;
                          const numLng = pos.coords.longitude;
                          setGpsLat(numLat);
                          setGpsLng(numLng);
                          sessionStorage.setItem('checkout_lat', String(numLat));
                          sessionStorage.setItem('checkout_lng', String(numLng));
                          setZonaValida(true);
                          setValidandoZona(false);
                        },
                        (err) => {
                          console.error("Error en checkout geolocalización:", err);
                          setValidandoZona(false);
                          sessionStorage.removeItem('checkout_lat');
                          sessionStorage.removeItem('checkout_lng');
                          setMensajeZona('Por favor concede el permiso de ubicación a tu navegador para realizar el pedido.');
                        }
                      );
                    }}
                    disabled={validandoZona}
                    className="w-full py-3 bg-[#382320] hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-[#4e362e]"
                  >
                    {validandoZona ? (
                      <><Loader2 size={16} className="animate-spin" /> Concediendo permiso...</>
                    ) : (
                      <>Conceder permiso</>
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-[#382320]">
                  <div className="flex items-center gap-2.5">
                    <MapPin size={18} className="text-[#8c6756]" />
                    <span className="font-bold text-xs uppercase tracking-wider text-[#382320]">Ubicación actual</span>
                  </div>
                  <span className="bg-[#382320] text-white text-[10px] px-2.5 py-1 rounded-full font-extrabold uppercase tracking-wider">
                    Activa
                  </span>
                </div>
              )}

              {/* DIRECCIÓN DE REFERENCIA (Con mayor énfasis) */}
              <div className="pt-2">
                <label className="block text-sm font-extrabold text-[#382320] uppercase tracking-wider mb-3">
                  Dirección de Referencia <span className="text-amber-700 font-extrabold text-xs">* (Obligatoria)</span>
                </label>

                {/* Referencias Guardadas (Santa Lucía, UVG Campus Sur, etc.) */}
                {direcciones.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {direcciones.map(dir => (
                      <button
                        key={dir.id}
                        type="button"
                        onClick={() => {
                          setDireccionReferencia(dir.direccion);
                          setDireccionSeleccionada(dir.id);
                        }}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border cursor-pointer flex items-center gap-2 ${
                          direccionReferencia === dir.direccion
                            ? 'bg-[#382320] text-white border-[#4e362e] shadow-md scale-[1.02]'
                            : 'bg-stone-50 text-[#382320] border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <MapPin size={14} className={direccionReferencia === dir.direccion ? 'text-white' : 'text-[#8c6756]'} />
                        <span>{dir.direccion} {dir.es_principal ? '(Principal)' : ''}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Input de texto para la Referencia */}
                <input
                  type="text"
                  required
                  placeholder="Ej. UVG Edificio N, aula 204 o frente a biblioteca..."
                  value={direccionReferencia}
                  onChange={(e) => setDireccionReferencia(e.target.value)}
                  className="w-full bg-stone-50 border-2 border-stone-200 text-[#382320] rounded-2xl px-4 py-3.5 text-sm font-semibold focus:outline-none focus:border-[#8c6756] focus:bg-white focus:ring-4 focus:ring-[#8c6756]/15 transition-all placeholder-stone-400 shadow-2xs"
                />

                {!mostrandoNuevaDireccion ? (
                  <button type="button" onClick={() => setMostrandoNuevaDireccion(true)} className="flex items-center gap-2 text-[#8c6756] font-extrabold hover:text-[#382320] transition-colors p-2 text-xs cursor-pointer mt-2">
                    <Plus size={16} /> Guardar una nueva referencia
                  </button>
                ) : (
                  <div className="flex gap-2 animate-fade-in mt-2">
                    <input 
                      type="text" 
                      className="flex-grow bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#8c6756]/30 text-[#382320]" 
                      placeholder="Ej. Casa de playa, UVG Edificio N..." 
                      value={nuevaDireccion} 
                      onChange={(e) => setNuevaDireccion(e.target.value)} 
                    />
                    <button type="button" onClick={async () => {
                      if(!nuevaDireccion.trim()) return;
                      try {
                        const res = await api.post('/cliente/direcciones', { direccion: nuevaDireccion, es_principal: false });
                        setDirecciones([...direcciones, res.data]);
                        setDireccionReferencia(res.data.direccion);
                        setDireccionSeleccionada(res.data.id);
                        setMostrandoNuevaDireccion(false);
                        setNuevaDireccion('');
                      } catch(err) {
                        console.error("Error guardando referencia", err);
                      }
                    }} className="bg-[#4e362e] text-white px-5 rounded-xl font-bold hover:bg-[#382320] transition-colors text-xs cursor-pointer">Guardar</button>
                  </div>
                )}
              </div>
            </div>

            <h2 className="text-2xl font-extrabold text-[#382320] mb-8 flex items-center gap-2 font-display">
              <CreditCard className="text-[#8c6756]" /> Método de Pago
            </h2>

            {/* Botón Pago Express estilo Mastercard/Apple Pay de media_1787287192926.png */}
            <div className="mb-8">
              <button 
                type="button" 
                onClick={() => { 
                  setMetodoPago('tarjeta'); 
                  const nombreCliente = usuario?.nombre ? usuario.nombre.toUpperCase() : 'ESAU MANHATTAN';
                  setNumero('5412 7512 3412 3456'); 
                  setNombre(nombreCliente); 
                  setExpiracion('12/28'); 
                  setCvc('888'); 
                }} 
                className="w-full py-4 bg-black hover:bg-stone-900 text-white rounded-2xl flex items-center justify-center gap-3 transition-all shadow-md active:scale-98 cursor-pointer border border-stone-800"
              >
                {/* Logo Mastercard Círculos Traslapados Calcado de media_1787287192926.png */}
                <div className="flex items-center">
                  <div className="w-6 h-6 bg-[#eb001b] rounded-full"></div>
                  <div className="w-6 h-6 bg-[#f79e1b] rounded-full -ml-3.5 opacity-90"></div>
                </div>
                <div className="h-4 w-px bg-white/20"></div>
                <span className="text-sm font-extrabold tracking-wider uppercase text-white font-display">Pago Rápido Express</span>
              </button>
              <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-stone-200"></div>
                <span className="text-xs text-stone-400 font-bold uppercase tracking-wider">o paga con tarjeta</span>
                <div className="flex-1 h-px bg-stone-200"></div>
              </div>
            </div>
            
            <div className="flex gap-4 mb-10">
              <button 
                type="button"
                onClick={() => setMetodoPago('tarjeta')}
                className={`flex-1 py-5 px-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-300 cursor-pointer ${metodoPago === 'tarjeta' ? 'border-[#8c6756] bg-stone-50 text-[#382320] shadow-sm font-extrabold' : 'border-stone-200 bg-white text-stone-400 hover:border-stone-300 hover:text-[#382320]'}`}
              >
                <CreditCard size={28} />
                <span className="text-sm">Tarjeta de Crédito / Débito</span>
              </button>
              <button 
                type="button"
                onClick={() => setMetodoPago('efectivo')}
                className={`flex-1 py-5 px-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-300 cursor-pointer ${metodoPago === 'efectivo' ? 'border-[#8c6756] bg-stone-50 text-[#382320] shadow-sm font-extrabold' : 'border-stone-200 bg-white text-stone-400 hover:border-stone-300 hover:text-[#382320]'}`}
              >
                <Banknote size={28} />
                <span className="text-sm">Efectivo al Recibir</span>
              </button>
            </div>

            <form onSubmit={handleProcesar} className="space-y-6">
              {metodoPago === 'tarjeta' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <label className="block text-xs font-extrabold text-[#382320] uppercase tracking-wider mb-2">Número de Tarjeta</label>
                    <input type="text" required maxLength={19} className="w-full bg-stone-50 border border-stone-200 text-[#382320] font-mono text-base font-bold rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:bg-white focus:ring-2 focus:ring-[#8c6756]/20 transition-all" placeholder="0000 0000 0000 0000" value={numero} onKeyDown={(e) => { if (e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault(); }} onChange={(e) => setNumero(formatCardNumber(e.target.value.replace(/\D/g, '')))} />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-[#382320] uppercase tracking-wider mb-2">Nombre del Titular</label>
                    <input type="text" required className="w-full bg-stone-50 border border-stone-200 text-[#382320] font-bold rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:bg-white focus:ring-2 focus:ring-[#8c6756]/20 transition-all uppercase text-sm" placeholder="JUAN PÉREZ" value={nombre} onChange={(e) => setNombre(e.target.value)} />
                  </div>
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <label className="block text-xs font-extrabold text-[#382320] uppercase tracking-wider mb-2">Expiración</label>
                      <input type="text" required maxLength={5} className="w-full bg-stone-50 border border-stone-200 text-[#382320] font-mono font-bold rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:bg-white focus:ring-2 focus:ring-[#8c6756]/20 transition-all text-sm" placeholder="MM/YY" value={expiracion} onChange={(e) => setExpiracion(formatExpiracion(e.target.value))} />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-extrabold text-[#382320] uppercase tracking-wider mb-2">CVC</label>
                      <input type="password" required maxLength={4} className="w-full bg-stone-50 border border-stone-200 text-[#382320] font-mono font-bold rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#8c6756] focus:bg-white focus:ring-2 focus:ring-[#8c6756]/20 transition-all tracking-widest text-sm" placeholder="•••" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))} />
                    </div>
                  </div>
                </div>
              )}

              {metodoPago === 'efectivo' && (
                <div className="bg-stone-50 p-8 rounded-2xl border border-stone-200 animate-fade-in text-center">
                  <Banknote size={48} className="mx-auto text-[#8c6756] mb-4" />
                  <h3 className="text-xl font-bold text-[#382320] mb-2 font-display">Pago contra entrega</h3>
                  <p className="text-stone-600 text-sm font-medium">Pagarás en efectivo al momento de recibir tu pedido. Por favor, intenta tener el monto exacto para facilitar el cambio.</p>
                </div>
              )}

              <div className="pt-6 border-t border-stone-200 mt-8">
                {/* Tarea 2D.5: aviso de zona inválida */}
                {zonaValida === false && (
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-bold flex items-center gap-2">
                    <span>⚠️</span> Delivery no disponible en tu zona. Serás redirigido...
                  </div>
                )}
                {validandoZona && (
                  <div className="mb-4 p-3 bg-stone-50 border border-stone-200 rounded-2xl text-stone-600 text-xs font-medium flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" /> Verificando zona de entrega...
                  </div>
                )}
                <button
                  type="submit"
                  disabled={procesando || validandoZona || zonaValida === false}
                  className={`w-full bg-[#382320] text-white py-4 rounded-2xl font-bold text-lg hover:bg-[#4e362e] transition-all shadow-md hover:shadow-lg flex justify-center items-center gap-3 active:scale-[0.98] cursor-pointer ${(procesando || validandoZona || zonaValida === false) ? 'opacity-80 cursor-wait' : ''}`}
                >
                  {procesando ? <Loader2 className="animate-spin" size={24} /> : <CreditCard size={24} />}
                  {procesando ? 'Procesando Pago Seguro...' : validandoZona ? 'Verificando zona...' : `Pagar Q${totalFinal.toFixed(2)} - Confirmar Orden`}
                </button>
              </div>
            </form>
          </div>

          {/* Mini-tarjeta visual ejecutiva y Resumen de Pago */}
          <div className="lg:col-span-2 flex flex-col gap-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            
            {metodoPago === 'tarjeta' ? (
              /* Tarjeta Mastercard Calcada Exactamente de media_1787287497256.png */
              <div className="bg-gradient-to-br from-white via-stone-50 to-stone-100 rounded-3xl p-7 text-[#1c1817] shadow-xl relative overflow-hidden transform transition-all duration-500 hover:scale-[1.02] h-56 flex flex-col justify-between border border-stone-200">
                {/* Arco curvo derecho calcado de media_1787287497256.png */}
                <div className="absolute top-0 right-0 w-44 h-full border-l border-stone-300/70 rounded-l-full bg-stone-100/40 pointer-events-none"></div>

                <div className="flex justify-between items-center relative z-10">
                  <span className="font-extrabold text-xl tracking-tight text-[#1c1817] font-display">Mastercard.</span>
                  {/* Icono Contactless NFC Waves */}
                  <div className="flex items-center text-[#1c1817]">
                    <Wifi size={22} className="rotate-90 text-[#1c1817]" />
                  </div>
                </div>

                {/* Chip EMV Plateado Calcado */}
                <div className="relative z-10 w-11 h-8 rounded-lg bg-gradient-to-br from-stone-200 via-stone-100 to-stone-300 border border-stone-300 shadow-2xs flex items-center justify-center">
                  <div className="w-7 h-5 border border-stone-400/50 rounded-xs"></div>
                </div>

                <div className="relative z-10">
                  <div className="text-lg tracking-widest font-mono mb-2 text-[#1c1817] font-bold">
                    {numero || '•••• •••• •••• ••••'}
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-[8px] text-stone-500 uppercase tracking-wider font-extrabold">VALID THRU</div>
                      <div className="font-bold text-xs text-[#1c1817] font-mono mb-0.5">{expiracion || 'MM/YY'}</div>
                      <div className="font-bold tracking-wide uppercase truncate w-36 text-xs text-[#1c1817]">
                        {nombre || (usuario?.nombre ? usuario.nombre.toUpperCase() : 'NOMBRE COMPLETO')}
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-black text-[#1c1817] uppercase tracking-wider mb-0.5">debit</span>
                      <div className="flex items-center">
                        <div className="w-7 h-7 bg-[#EB001B] rounded-full"></div>
                        <div className="w-7 h-7 bg-[#FF5F00] rounded-full -ml-3.5 opacity-90"></div>
                      </div>
                      <span className="text-[9px] font-bold text-[#1c1817] tracking-tighter lowercase mt-0.5">mastercard.</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
               <div className="bg-gradient-to-br from-[#382320] to-[#1e1210] rounded-3xl p-8 text-white shadow-md flex flex-col items-center justify-center h-56 text-center border border-[#8c6756]/30">
                 <Banknote size={48} className="mb-4 text-[#8c6756]" />
                 <h3 className="text-xl font-bold mb-2 font-display">Pago en Efectivo</h3>
                 <p className="text-stone-300 text-xs">Recuerda pedir tu factura al repartidor al recibir tu pedido.</p>
               </div>
            )}

            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
               <h3 className="text-xl font-extrabold text-[#382320] mb-6 flex items-center justify-between font-display">
                 Resumen de Pago
                 <span className="text-xs font-bold text-[#8c6756] bg-stone-100 px-3 py-1 rounded-full border border-stone-200">Pago Seguro</span>
               </h3>
               
               <div className="space-y-3 mb-6">
                 {items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm text-stone-700 font-medium">
                       <span className="truncate pr-2">
                         <span className="font-extrabold text-[#382320] mr-1.5">{item.cantidad}</span> {item.nombre}
                       </span>
                      <span className="font-bold text-[#382320]">Q{(item.precio * item.cantidad).toFixed(2)}</span>
                    </div>
                 ))}
                 
                  {/* Si tiene recompensa de puntos aplicada */}
                  {recompensaActiva && descuentoRecompensa > 0 && (
                    <div className="flex justify-between items-center text-sm bg-stone-50 px-4 py-3 rounded-2xl border border-stone-200 text-[#382320]">
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <span className="bg-[#8c6756] text-white text-[10px] font-black px-2 py-0.5 rounded-full tracking-wider uppercase flex-shrink-0">
                          Recompensa
                        </span>
                        <span className="text-[#382320] font-bold text-xs truncate">
                          {recompensaActiva}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="font-extrabold text-green-700 text-sm tracking-tight">-Q{descuentoRecompensa.toFixed(2)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setRecompensaActiva(null);
                            setRecompensaId(null);
                            setPuntosACanjear(0);
                          }}
                          className="p-1 text-stone-400 hover:text-red-600 hover:bg-stone-200/60 rounded-full transition-colors cursor-pointer"
                          title="Quitar recompensa"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Si tiene promoción aplicada */}
                  {promocionAplicada && descuentoPromocion > 0 && (
                    <div className="flex justify-between items-center text-sm bg-stone-50 px-4 py-3 rounded-2xl border border-stone-200 text-[#382320]">
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <span className="bg-[#382320] text-white text-[10px] font-black px-2 py-0.5 rounded-full tracking-wider uppercase flex-shrink-0">
                          {promocionAplicada.descuento_porcentaje}% OFF
                        </span>
                        <span className="text-[#382320] font-bold text-xs truncate">
                          {promocionAplicada.nombre}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="font-extrabold text-green-700 text-sm tracking-tight">-Q{descuentoPromocion.toFixed(2)}</span>
                        <button
                          type="button"
                          onClick={() => removerPromocion()}
                          className="p-1 text-stone-400 hover:text-red-600 hover:bg-stone-200/60 rounded-full transition-colors cursor-pointer"
                          title="Quitar promoción"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between text-stone-600 pt-4 border-t border-stone-100 text-sm font-medium">
                    <span>Costo de envío</span>
                    {costoEnvio === 0 ? (
                      <span className="text-green-700 font-bold">Gratis</span>
                    ) : (
                      <span className="font-extrabold text-[#382320]">Q{costoEnvio.toFixed(2)}</span>
                    )}
                  </div>
               </div>

               <div className="border-t border-stone-200 pt-6">
                 <div className="flex justify-between items-end">
                   <span className="text-lg font-extrabold text-[#382320]">Total a Pagar</span>
                   <span className="text-3xl font-display font-black text-[#382320]">Q{totalFinal.toFixed(2)}</span>
                 </div>
               </div>
            </div>
          </div>

        </div>
      </div>

      {/* Modal Emergente Estilo Apple Glassmorphism de Aviso en Checkout */}
      {modalMensaje && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-lg animate-fade-in"
          onClick={() => setModalMensaje(null)}
        >
          <div 
            className="bg-white/65 backdrop-blur-2xl rounded-[2.5rem] p-8 sm:p-10 max-w-sm w-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] relative text-center border border-white/60 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setModalMensaje(null)} 
              className="absolute top-5 right-5 text-gray-500 hover:text-black bg-white/40 hover:bg-white/70 backdrop-blur-md rounded-full p-2 transition-all shadow-xs"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>

            {/* Icono de Taza de Café de Lucide (NO Emoji) */}
            <div className="w-20 h-20 bg-white/50 backdrop-blur-md border border-white/70 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Coffee size={36} className="text-coffee-800 drop-shadow-xs" />
            </div>

            <h3 className="text-2xl font-bold text-coffee-950 mb-3 font-display tracking-tight">
              Cafetería Manhattan
            </h3>

            <p className="text-coffee-800 text-sm leading-relaxed mb-8 px-1">
              {modalMensaje}
            </p>

            <button 
              onClick={() => setModalMensaje(null)}
              className="w-full py-4 bg-[#36221c]/90 hover:bg-black text-white font-bold text-base rounded-2xl backdrop-blur-md transition-all shadow-lg hover:shadow-xl active:scale-95"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

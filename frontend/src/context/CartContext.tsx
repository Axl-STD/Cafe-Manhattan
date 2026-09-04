import { useAuth } from './AuthContext';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../api/axios';

export interface ProductoCarrito {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
  stock?: number;
  es_canje?: boolean;
  recompensa_id?: number;
  puntos_requeridos?: number;
}

export interface PromocionAplicada {
  id: number;
  nombre: string;
  descuento_porcentaje: number;
}

interface CartState {
  items: ProductoCarrito[];
  agregarAlCarrito: (producto: ProductoCarrito) => boolean;
  removerDelCarrito: (id: number, es_canje?: boolean) => void;
  actualizarCantidad: (id: number, cantidad: number, maxStock?: number, es_canje?: boolean) => void;
  limpiarCarrito: () => void;
  promocionAplicada: PromocionAplicada | null;
  aplicarPromocion: (promo: PromocionAplicada) => Promise<{ exito: boolean; mensaje?: string }>;
  removerPromocion: () => void;
  subtotal: number;
  descuentoPromocion: number;
  total: number;
  errorCarrito: string | null;
  limpiarErrorCarrito: () => void;
}

const CartContext = createContext<CartState | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const [errorCarrito, setErrorCarrito] = useState<string | null>(null);

  const limpiarErrorCarrito = () => setErrorCarrito(null);

  const [items, setItems] = useState<ProductoCarrito[]>(() => {
    try {
      const saved = localStorage.getItem('manhattan_cart_items') || localStorage.getItem('manhattan_carrito_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (usuario) {
      const pendingRewardStr = localStorage.getItem('manhattan_pending_reward');
      if (pendingRewardStr) {
        try {
          const recompensa = JSON.parse(pendingRewardStr);
          const nombreProd = recompensa.nombre_producto || recompensa.nombre || 'Producto Recompensa';
          const recId = recompensa.recompensa_id || recompensa.id;
          const prodId = recompensa.producto_id || recompensa.id;

          setItems(prev => {
            const tieneNormales = prev.some(p => !p.es_canje && p.cantidad > 0);
            if (!tieneNormales) return prev;
            const existente = prev.find(p => p.id === Number(prodId) && p.es_canje);
            if (existente) return prev;
            return [...prev, {
              id: Number(prodId),
              nombre: `${nombreProd} (Canje)`,
              precio: 0.01,
              imagen: recompensa.imagen_url || '',
              cantidad: 1,
              es_canje: true,
              recompensa_id: Number(recId),
              puntos_requeridos: Number(recompensa.puntos_requeridos)
            }];
          });
          localStorage.removeItem('manhattan_pending_reward');
        } catch (e) {
        }
      }
    }
  }, [usuario]);

  useEffect(() => {
    const handleClearCart = () => {
      setItems([]);
      setPromocionAplicada(null);
      localStorage.removeItem('manhattan_cart_items');
      localStorage.removeItem('manhattan_carrito_items');
      localStorage.removeItem('promocionAplicada');
      localStorage.removeItem('manhattan_pending_reward');
    };

    window.addEventListener('manhattan_clear_cart', handleClearCart);
    return () => window.removeEventListener('manhattan_clear_cart', handleClearCart);
  }, []);
  const [promocionAplicada, setPromocionAplicada] = useState<PromocionAplicada | null>(() => {
    try {
      const saved = localStorage.getItem('promocionAplicada');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (items.length > 0) {
        localStorage.setItem('manhattan_cart_items', JSON.stringify(items));
      } else {
        localStorage.removeItem('manhattan_cart_items');
      }
    } catch (e) {
      console.error("Error guardando items del carrito:", e);
    }
  }, [items]);

  useEffect(() => {
    if (promocionAplicada) {
      localStorage.setItem('promocionAplicada', JSON.stringify(promocionAplicada));
    } else {
      localStorage.removeItem('promocionAplicada');
    }
  }, [promocionAplicada]);

  const agregarAlCarrito = (producto: ProductoCarrito): boolean => {
    setErrorCarrito(null);

    let exito = true;

    setItems(prev => {
      if (producto.es_canje) {
        const tieneNormales = prev.some(p => !p.es_canje && p.cantidad > 0);
        if (!tieneNormales) {
          setErrorCarrito('Debes agregar al menos un producto del menú al carrito antes de canjear una recompensa.');
          exito = false;
          return prev;
        }
        const canjesActuales = prev.filter(p => p.es_canje).reduce((sum, p) => sum + p.cantidad, 0);
        if (canjesActuales >= 3) {
          setErrorCarrito('Máximo 3 recompensas por pedido.');
          exito = false;
          return prev;
        }
      }

      const existente = prev.find(p => p.id === producto.id && !!p.es_canje === !!producto.es_canje);
      const stockDisponible = producto.stock ?? existente?.stock ?? 9999;

      if (existente) {
        if (producto.es_canje) return prev;
        const nuevaCantidad = Math.min(existente.cantidad + producto.cantidad, stockDisponible);
        return prev.map(p => (p.id === producto.id && !!p.es_canje === !!producto.es_canje) ? { ...p, cantidad: nuevaCantidad, stock: stockDisponible } : p);
      }
      
      const cantidadInicial = producto.es_canje ? 1 : Math.min(producto.cantidad, stockDisponible);
      return [...prev, { ...producto, cantidad: cantidadInicial }];
    });

    return exito;
  };

  const removerDelCarrito = (id: number, es_canje?: boolean) => {
    setItems(prev => {
      const filtrados = prev.filter(p => !(p.id === id && !!p.es_canje === !!es_canje));
      const tieneNormales = filtrados.some(p => !p.es_canje && p.cantidad > 0);
      return tieneNormales ? filtrados : [];
    });
  };

  const actualizarCantidad = (id: number, cantidad: number, maxStock?: number, es_canje?: boolean) => {
    if (cantidad < 1) {
      removerDelCarrito(id, es_canje);
      return;
    }
    setItems(prev => {
      const actualizados = prev.map(p => {
        if (p.id !== id || !!p.es_canje !== !!es_canje) return p;
        if (p.es_canje) return { ...p, cantidad: 1 };
        const limite = maxStock ?? p.stock ?? 9999;
        return { ...p, cantidad: Math.min(cantidad, limite) };
      });
      const tieneNormales = actualizados.some(p => !p.es_canje && p.cantidad > 0);
      return tieneNormales ? actualizados : [];
    });
  };

  const aplicarPromocion = async (promo: PromocionAplicada): Promise<{ exito: boolean; mensaje?: string }> => {
    try {
      if (promo.id) {
        await api.get(`/promociones/validar/${promo.id}`);
      }
      setPromocionAplicada(promo);
      return { exito: true };
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Lo sentimos, ya utilizaste este cupón';
      return { exito: false, mensaje: msg };
    }
  };

  const removerPromocion = () => {
    setPromocionAplicada(null);
  };

  const limpiarCarrito = () => {
    setItems([]);
    setPromocionAplicada(null);
    try {
      localStorage.removeItem('manhattan_cart_items');
      localStorage.removeItem('promocionAplicada');
    } catch {}
  };

  const subtotal = items.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
  const porcentaje = Number(promocionAplicada?.descuento_porcentaje || 0);
  const descuentoPromocion = (subtotal * porcentaje) / 100;
  const total = Math.max(subtotal - descuentoPromocion, 0);

  return (
    <CartContext.Provider 
      value={{ 
        items, 
        agregarAlCarrito, 
        removerDelCarrito, 
        actualizarCantidad, 
        limpiarCarrito, 
        promocionAplicada, 
        aplicarPromocion, 
        removerPromocion, 
        subtotal, 
        descuentoPromocion, 
        total,
        errorCarrito,
        limpiarErrorCarrito
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}

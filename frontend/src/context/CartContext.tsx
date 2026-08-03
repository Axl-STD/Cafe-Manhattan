import { createContext, useContext, useState, ReactNode } from 'react';

export interface ProductoCarrito {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
}

interface CartState {
  items: ProductoCarrito[];
  agregarAlCarrito: (producto: ProductoCarrito) => void;
  removerDelCarrito: (id: number) => void;
  actualizarCantidad: (id: number, cantidad: number) => void;
  limpiarCarrito: () => void;
  total: number;
}

const CartContext = createContext<CartState | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ProductoCarrito[]>([]);

  const agregarAlCarrito = (producto: ProductoCarrito) => {
    setItems(prev => {
      const existente = prev.find(p => p.id === producto.id);
      if (existente) {
        return prev.map(p => p.id === producto.id ? { ...p, cantidad: p.cantidad + producto.cantidad } : p);
      }
      return [...prev, producto];
    });
  };

  const removerDelCarrito = (id: number) => {
    setItems(prev => prev.filter(p => p.id !== id));
  };

  const actualizarCantidad = (id: number, cantidad: number) => {
    if (cantidad < 1) return;
    setItems(prev => prev.map(p => p.id === id ? { ...p, cantidad } : p));
  };

  const limpiarCarrito = () => setItems([]);

  const total = items.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

  return (
    <CartContext.Provider value={{ items, agregarAlCarrito, removerDelCarrito, actualizarCantidad, limpiarCarrito, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}

import { createContext, useContext, useEffect, useState } from 'react';
import { addLine, parseStoredCart, removeLine, setQty } from '../lib/cart.js';

const KEY = 'chilling:cart:v2';
const CartContext = createContext(null);

function loadCart() {
  try {
    return parseStoredCart(localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadCart);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      // Navegación privada o sin espacio: el carrito sigue en memoria.
    }
  }, [lines]);

  const value = {
    lines,
    isOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
    add(line) {
      setLines((current) => addLine(current, line));
      setOpen(true);
    },
    setQty: (key, qty) => setLines((current) => setQty(current, key, qty)),
    remove: (key) => setLines((current) => removeLine(current, key)),
    clear: () => setLines([]),
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export const useCart = () => useContext(CartContext);

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import * as customerService from '../services/customerService';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user || user.role !== 'CUSTOMER') { setCart([]); return; }
    setLoading(true);
    try {
      const data = await customerService.getCart();
      setCart(data);
    } catch {
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { refreshCart(); }, [refreshCart]);

  const addItem = async (productId, quantity) => {
    await customerService.addToCart(productId, quantity);
    await refreshCart();
  };

  const removeItem = async (productId) => {
    await customerService.removeFromCart(productId);
    await refreshCart();
  };

  const itemCount = cart.reduce((sum, item) => sum + 1, 0);
  const subtotal = cart.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);

  return (
    <CartContext.Provider value={{ cart, loading, itemCount, subtotal, addItem, removeItem, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

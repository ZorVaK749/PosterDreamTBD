import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

import { CartContext } from './useCart';

export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();

  const fetchCartCount = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCartCount(0); // Si no hay token, el carrito es 0
      return;
    }
    
    try {
      const res = await fetch(`${API_URL}/api/carrito`, {
        headers: { 'x-auth-token': token }
      });
      if (!res.ok) {
        setCartCount(0); // Si hay error (token viejo), el carrito es 0
        return;
      }
      const data = await res.json(); // data es el array de items
      const totalItems = data.reduce((acc, item) => acc + item.cantidad, 0);
      setCartCount(totalItems);
    } catch (error) {
      console.error("Error al cargar conteo de carrito:", error);
      setCartCount(0);
    }
  }, []);

  const addToCart = async (productoId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Debes iniciar sesión para añadir al carrito.');
      navigate('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/carrito/agregar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({ productoId })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      alert(data.message); // "Producto añadido al carrito"
      fetchCartCount(); // Volvemos a pedir el conteo total al backend

    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const clearCartCount = () => {
    setCartCount(0);
  };
  
  const value = {
    cartCount,
    fetchCartCount,
    addToCart,
    clearCartCount
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
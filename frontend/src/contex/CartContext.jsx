import React, { createContext, useContext, useMemo, useState } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("cartItems");
    try {
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      localStorage.removeItem("cartItems");
      return [];
    }
  });

  const saveCart = (items) => {
    setCartItems(items);
    localStorage.setItem("cartItems", JSON.stringify(items));
  };

  const addToCart = (product, quantity = 1) => {
    const productId = product._id || product.id;
    const existingItem = cartItems.find((item) => item.id === productId);

    if (existingItem) {
      saveCart(
        cartItems.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      );
      return;
    }

    const imageValue = Array.isArray(product.imageUrl)
      ? product.imageUrl[0]
      : product.imageUrl;

    saveCart([
      ...cartItems,
      {
        id: productId,
        name: product.name,
        price: Number(product.price || 0),
        imageUrl: imageValue || product.image || "/shopnest_logo.png.jpeg",
        quantity,
      },
    ]);
  };

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) {
      removeFromCart(id);
      return;
    }

    saveCart(
      cartItems.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (id) => {
    saveCart(cartItems.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    saveCart([]);
  };

  const cartSummary = useMemo(() => {
    return cartItems.reduce(
      (summary, item) => ({
        count: summary.count + item.quantity,
        total: summary.total + item.price * item.quantity,
      }),
      { count: 0, total: 0 }
    );
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartSummary,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

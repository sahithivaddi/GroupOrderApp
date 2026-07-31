import React, { createContext, useContext, useState } from 'react';

export interface CartItem {
  name: string;
  price: string;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  increaseQty: (name: string) => void;
  decreaseQty: (name: string) => void;
  removeItem: (name: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: any) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (item: CartItem) => {
    setCart(previous => {
      const exists = previous.find(x => x.name === item.name);

      if (exists) {
        return previous.map(x =>
          x.name === item.name
            ? {
                ...x,
                quantity: x.quantity + item.quantity,
              }
            : x,
        );
      }

      return [...previous, item];
    });
  };

  const increaseQty = (name: string) => {
    setCart(prev =>
      prev.map(item =>
        item.name === name
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item,
      ),
    );
  };

  const decreaseQty = (name: string) => {
    setCart(prev =>
      prev.map(item =>
        item.name === name && item.quantity > 1
          ? {
              ...item,
              quantity: item.quantity - 1,
            }
          : item,
      ),
    );
  };

  const removeItem = (name: string) => {
    setCart(prev => prev.filter(item => item.name !== name));
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,

        addToCart,

        increaseQty,

        decreaseQty,

        removeItem,

        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('CartProvider missing');
  }

  return context;
};

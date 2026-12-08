import { useState, useMemo } from "react";
import { CartContext } from "./useCart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addToCart = (product, { size, color }) => {
    const unitPrice = product.priceDiscount ?? product.price;
    const itemKey = `${product.id}-${size}-${color}`;

    setItems((prev) => {
      const existing = prev.find((entry) => entry.key === itemKey);
      if (existing) {
        return prev.map((entry) =>
          entry.key === itemKey
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }
      return [
        ...prev,
        {
          key: itemKey,
          id: product.id,
          name: product.name,
          image: product.image,
          price: unitPrice,
          size,
          color,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (itemKey) => {
    setItems((prev) => prev.filter((entry) => entry.key !== itemKey));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items],
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, entry) => sum + entry.price * entry.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      totalPrice,
      addToCart,
      removeFromCart,
      clearCart,
    }),
    [items, totalCount, totalPrice],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

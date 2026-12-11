import { useState, useMemo, useEffect } from "react";
import { CartContext } from "./useCart";

const CART_STORAGE_KEY = "digital-store:cart";
const ORDERS_STORAGE_KEY = "digital-store:orders";

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStorage(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState(() =>
    readStorage(ORDERS_STORAGE_KEY, []),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignora erro de quota ou modo privado
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignora erro de quota ou modo privado
    }
  }, [orders]);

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

  const updateQuantity = (itemKey, delta) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.key === itemKey
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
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

  const placeOrder = () => {
    if (items.length === 0) return null;

    const newOrder = {
      id: `DS-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString("pt-BR"),
      status: "Pedido confirmado",
      items: items.map((entry) => ({ ...entry })),
      total: totalPrice,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setItems([]);
    return newOrder;
  };

  const value = useMemo(
    () => ({
      items,
      orders,
      totalCount,
      totalPrice,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, orders, totalCount, totalPrice],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

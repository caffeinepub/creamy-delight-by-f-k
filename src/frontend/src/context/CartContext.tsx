import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  category: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

// Module-level cart key tracker — avoids circular deps with AuthContext
let _cartKey: string | null = null;

const CartContext = createContext<CartContextType | null>(null);

function loadItemsFromKey(key: string): CartItem[] {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  // On mount, check if a session already exists and load that user's cart
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const session = localStorage.getItem("bakery_session");
      if (session) {
        const user = JSON.parse(session);
        if (user?.mobile) {
          _cartKey = `cart_${user.mobile}`;
          return loadItemsFromKey(_cartKey);
        }
      }
    } catch {}
    return [];
  });

  // Persist cart whenever items change (only when a user key is set)
  useEffect(() => {
    if (_cartKey) {
      localStorage.setItem(_cartKey, JSON.stringify(items));
    }
  }, [items]);

  // Listen for auth events dispatched by AuthContext
  useEffect(() => {
    const handler = (e: Event) => {
      const { mobile } = (e as CustomEvent<{ mobile: string | null }>).detail;
      if (mobile) {
        _cartKey = `cart_${mobile}`;
        setItems(loadItemsFromKey(_cartKey));
      } else {
        _cartKey = null;
        setItems([]);
      }
    };
    window.addEventListener("bakery:cart:load", handler);
    return () => window.removeEventListener("bakery:cart:load", handler);
  }, []);

  const addItem = (item: Omit<CartItem, "quantity">) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

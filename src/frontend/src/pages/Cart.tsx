import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Link } from "@tanstack/react-router";
import { Lock, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const CATEGORY_EMOJI: Record<string, string> = {
  Cakes: "🎂",
  Pastries: "🥐",
  Drinks: "🥤",
};

export default function Cart() {
  const { items, removeItem, updateQuantity, totalPrice } = useCart();
  const { customer } = useAuth();

  if (!customer) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="bg-card rounded-3xl shadow-card p-12">
          <Lock className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">
            Please login to continue
          </h2>
          <p className="text-muted-foreground mb-6">
            You need to be logged in to view your cart.
          </p>
          <Button
            asChild
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
            data-ocid="cart.primary_button"
          >
            <Link to="/login">Login</Link>
          </Button>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main
        className="max-w-2xl mx-auto px-4 py-20 text-center"
        data-ocid="cart.empty_state"
      >
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">
          Your cart is empty
        </h2>
        <p className="text-muted-foreground mb-6">
          Add some delicious treats to get started!
        </p>
        <Button
          asChild
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
          data-ocid="cart.primary_button"
        >
          <Link to="/shop">Browse Our Shop</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="font-display text-3xl font-bold text-foreground mb-8">
          Your Cart
        </h1>

        <div className="space-y-4 mb-8">
          <AnimatePresence>
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="bg-card rounded-2xl p-4 flex items-center gap-4 shadow-card"
                data-ocid={`cart.item.${i + 1}`}
              >
                <div className="bg-accent/30 rounded-xl h-16 w-16 flex items-center justify-center shrink-0 text-3xl">
                  {CATEGORY_EMOJI[item.category] ?? "🍰"}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground truncate">
                    {item.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    ₹{item.price.toFixed(2)} each
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                    data-ocid={`cart.toggle.${i + 1}`}
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="font-medium min-w-[1.5rem] text-center">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                    data-ocid={`cart.toggle.${i + 1}`}
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <div className="font-bold text-primary">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                  data-ocid={`cart.delete_button.${i + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-card">
          <div className="flex justify-between mb-3 text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">₹{totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-3 text-sm">
            <span className="text-muted-foreground">Delivery</span>
            <span className="font-medium text-green-600">Free</span>
          </div>
          <Separator className="my-3" />
          <div className="flex justify-between text-lg font-bold mb-6">
            <span>Total</span>
            <span className="text-primary">₹{totalPrice.toFixed(2)}</span>
          </div>
          <Button
            asChild
            size="lg"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
            data-ocid="cart.primary_button"
          >
            <Link to="/checkout">Proceed to Checkout</Link>
          </Button>
        </div>
      </motion.div>
    </main>
  );
}

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/hooks/useQueries";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const CATEGORY_EMOJI: Record<string, string> = {
  Cakes: "🎂",
  Pastries: "🥐",
  Drinks: "🥤",
};

const WA_NUMBER = "919999999999";

export default function ProductDetail() {
  const { id } = useParams({ from: "/shop/$id" });
  const { data: products, isLoading } = useProducts();
  const { addItem, items } = useCart();
  const [qty, setQty] = useState(1);

  const product = products?.find((p) => p.id === Number(id));
  const cartItem = items.find((i) => i.id === Number(id));

  const handleAddToCart = () => {
    if (!product) return;
    const baseQty = cartItem?.quantity ?? 0;
    for (let i = 0; i < qty; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
      });
    }
    toast.success(
      `${qty}x ${product.name} added to cart! (Total: ${baseQty + qty})`,
    );
  };

  const handleWhatsApp = () => {
    if (!product) return;
    const text = encodeURIComponent(`Hi, I'd like to order: ${product.name}`);
    window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank");
  };

  if (isLoading) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10">
        <Skeleton className="h-10 w-24 mb-8" />
        <div className="grid md:grid-cols-2 gap-10">
          <Skeleton className="h-80 rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-5xl mb-4">🍰</p>
        <h2 className="font-display text-2xl font-bold mb-4">
          Product not found
        </h2>
        <Button asChild>
          <Link to="/shop">Back to Shop</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8 transition-colors"
        data-ocid="product.link"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Shop
      </Link>

      <motion.div
        className="grid md:grid-cols-2 gap-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="rounded-3xl overflow-hidden h-80 md:h-full min-h-64">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover rounded-3xl"
            />
          ) : (
            <div className="bg-accent/30 h-full flex items-center justify-center rounded-3xl">
              <span className="text-8xl">
                {CATEGORY_EMOJI[product.category] ?? "🍰"}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <Badge className="w-fit mb-3 bg-secondary text-secondary-foreground border-0">
            {product.category}
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            {product.name}
          </h1>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            {product.description}
          </p>
          <div className="text-3xl font-bold text-primary mb-6">
            ₹{product.price.toFixed(2)}
          </div>

          {product.inStock ? (
            <>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium">Quantity:</span>
                <div className="flex items-center gap-2 border border-border rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="px-3 py-2 hover:bg-muted transition-colors"
                    data-ocid="product.toggle"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 font-medium min-w-[3rem] text-center">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(qty + 1)}
                    className="px-3 py-2 hover:bg-muted transition-colors"
                    data-ocid="product.toggle"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <Button
                onClick={handleAddToCart}
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl mb-3"
                data-ocid="product.primary_button"
              >
                <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart — ₹
                {(product.price * qty).toFixed(2)}
              </Button>
              <button
                type="button"
                onClick={handleWhatsApp}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#25D366" }}
                data-ocid="product.secondary_button"
              >
                <span>💬</span> Order via WhatsApp
              </button>
            </>
          ) : (
            <div className="bg-muted rounded-2xl p-4 text-center text-muted-foreground">
              This item is currently out of stock.
            </div>
          )}

          <div className="mt-6 flex gap-4 text-xs text-muted-foreground">
            <span>✓ Fresh daily</span>
            <span>✓ Premium ingredients</span>
            <span>✓ Handcrafted</span>
          </div>
        </div>
      </motion.div>
    </main>
  );
}

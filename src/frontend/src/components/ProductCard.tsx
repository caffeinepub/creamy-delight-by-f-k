import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { ProductWithId } from "@/hooks/useQueries";
import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

const CATEGORY_EMOJI: Record<string, string> = {
  Cakes: "🎂",
  Pastries: "🥐",
  Drinks: "🥤",
};

interface ProductCardProps {
  product: ProductWithId;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const { customer } = useAuth();
  const navigate = useNavigate();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!customer) {
      toast.error("Please login first");
      navigate({ to: "/login" });
      return;
    }
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
    });
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link
        to="/shop/$id"
        params={{ id: String(product.id) }}
        data-ocid={`shop.item.${index + 1}`}
      >
        <div className="bg-card rounded-3xl shadow-card hover:shadow-card-hover transition-shadow duration-300 overflow-hidden group">
          <div className="h-48 overflow-hidden">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="bg-accent/30 h-full flex items-center justify-center">
                <span className="text-6xl group-hover:scale-110 transition-transform duration-300">
                  {CATEGORY_EMOJI[product.category] ?? "🍰"}
                </span>
              </div>
            )}
          </div>
          <div className="p-5">
            <Badge className="mb-2 bg-secondary text-secondary-foreground border-0 text-xs">
              {product.category}
            </Badge>
            <h3 className="font-display font-semibold text-foreground mb-1 line-clamp-1">
              {product.name}
            </h3>
            <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
              {product.description}
            </p>
            <div className="flex items-center justify-between">
              <span className="font-bold text-primary text-lg">
                ₹{product.price.toFixed(2)}
              </span>
              {product.inStock ? (
                <Button
                  size="sm"
                  onClick={handleAddToCart}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
                  data-ocid={`shop.primary_button.${index + 1}`}
                >
                  <ShoppingCart className="h-4 w-4 mr-1" /> Add
                </Button>
              ) : (
                <span className="text-xs font-medium text-destructive bg-destructive/10 px-3 py-1.5 rounded-lg">
                  Out of Stock
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

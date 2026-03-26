import ProductCard from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProducts } from "@/hooks/useQueries";
import { useSearch } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const CATEGORIES = ["All", "Cakes", "Pastries", "Drinks"];
const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"];

export default function Shop() {
  const search = useSearch({ from: "/shop" }) as { category?: string };
  const [activeCategory, setActiveCategory] = useState<string>(
    search.category ?? "All",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const { data: products, isLoading } = useProducts();

  const filtered = (products ?? []).filter((p) => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="font-display text-4xl font-bold text-foreground mb-2">
          Our Bakery Shop
        </h1>
        <p className="text-muted-foreground mb-8">
          Choose from our freshly baked selection
        </p>
      </motion.div>

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          className="pl-9 rounded-xl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          data-ocid="shop.search_input"
        />
      </div>

      <Tabs
        value={activeCategory}
        onValueChange={setActiveCategory}
        className="mb-8"
      >
        <TabsList className="bg-muted h-auto p-1 rounded-xl">
          {CATEGORIES.map((cat) => (
            <TabsTrigger
              key={cat}
              value={cat}
              className="rounded-lg px-5 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              data-ocid="shop.tab"
            >
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          data-ocid="shop.loading_state"
        >
          {SKELETON_KEYS.map((k) => (
            <Skeleton key={k} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center" data-ocid="shop.empty_state">
          <p className="text-5xl mb-4">🍰</p>
          <p className="text-muted-foreground">
            No products found. Try a different category or search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              data-ocid={`shop.item.${i + 1}`}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}

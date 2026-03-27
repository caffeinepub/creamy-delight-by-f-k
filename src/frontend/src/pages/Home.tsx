import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useInitSampleData, useProducts } from "@/hooks/useQueries";
import { getAdminSettings } from "@/utils/localStore";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Star, Truck } from "lucide-react";
import { motion } from "motion/react";

const CATEGORIES = [
  {
    name: "Cakes",
    emoji: "🎂",
    desc: "Celebrate every moment with our stunning layered cakes",
  },
  {
    name: "Pastries",
    emoji: "🥐",
    desc: "Flaky, buttery pastries baked fresh every morning",
  },
  {
    name: "Drinks",
    emoji: "🥤",
    desc: "Refreshing artisan drinks to complement your treats",
  },
];

const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"];

export default function Home() {
  useInitSampleData();
  const { data: products, isLoading } = useProducts();
  const featured = products?.slice(0, 6) ?? [];
  const settings = getAdminSettings();

  return (
    <main>
      {/* Hero */}
      <section className="min-h-[80vh] flex items-center justify-center bg-accent/20">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, oklch(0.91 0.04 15), transparent 50%), radial-gradient(circle at 80% 20%, oklch(0.48 0.082 55 / 0.5), transparent 50%)",
          }}
        />
        <div className="relative text-center px-4 max-w-3xl mx-auto py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-block bg-secondary/80 text-secondary-foreground text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              🌸 Freshly Baked Daily
            </span>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-foreground leading-tight mb-4">
              Creamy Delight
              <span className="block text-primary italic">By F.K</span>
            </h1>
            {settings.websiteDescription ? (
              <div
                className="text-base text-muted-foreground mb-4 max-w-xl mx-auto text-left"
                style={{ whiteSpace: "pre-line" }}
              >
                {settings.websiteDescription}
              </div>
            ) : null}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mt-5 mb-6">
              <Button
                asChild
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl px-6 text-sm h-[42px] max-w-[210px] w-full"
                data-ocid="home.primary_button"
              >
                <Link to="/shop">
                  Shop Now <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-2xl px-6 text-sm h-[42px] border-primary text-primary hover:bg-primary/10 max-w-[210px] w-full"
                data-ocid="home.secondary_button"
              >
                <Link to="/shop">View Menu</Link>
              </Button>
            </div>

            <div className="flex gap-10 justify-center mt-8 pb-6">
              {[
                { icon: Star, label: "Premium Quality" },
                { icon: Clock, label: "Fresh Daily" },
                { icon: Truck, label: "Fast Delivery" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1 text-muted-foreground"
                >
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="text-xs font-medium">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-center text-foreground mb-2">
            Our Specialties
          </h2>
          <p className="text-center text-muted-foreground mb-10">
            Handcrafted with premium ingredients, made to delight
          </p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link to="/shop" search={{ category: cat.name }}>
                <div className="bg-card rounded-2xl p-8 text-center shadow-card hover:shadow-card-hover transition-all hover:-translate-y-1 cursor-pointer border border-border">
                  <div className="text-5xl mb-4">{cat.emoji}</div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{cat.desc}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-center text-foreground mb-2">
            Featured Treats
          </h2>
          <p className="text-center text-muted-foreground mb-10">
            Our most loved bakes, just waiting for you
          </p>
        </motion.div>

        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            data-ocid="home.loading_state"
          >
            {SKELETON_KEYS.map((k) => (
              <Skeleton key={k} className="h-72 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <ProductCard product={p} />
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Button
            asChild
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl px-8"
            data-ocid="home.primary_button"
          >
            <Link to="/shop">
              View All Products <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-4 sm:mx-6 mb-16 rounded-3xl bg-primary text-primary-foreground p-10 sm:p-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
            Order Fresh Today 🎂
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-lg mx-auto">
            Place your order before 2 PM for same-day delivery. Custom cakes
            available for special occasions!
          </p>
          <Button
            asChild
            size="lg"
            className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 rounded-2xl px-8 text-base font-semibold"
            data-ocid="home.primary_button"
          >
            <Link to="/shop">Order Now</Link>
          </Button>
        </motion.div>
      </section>
    </main>
  );
}

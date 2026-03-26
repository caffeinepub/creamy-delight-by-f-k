import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Link } from "@tanstack/react-router";
import { Menu, ShoppingCart, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { totalItems } = useCart();
  const { customer, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-xs">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" data-ocid="nav.link">
          <span className="text-2xl">🍰</span>
          <div className="flex flex-col leading-tight">
            <span
              className="text-primary"
              style={{
                fontFamily: "Parisienne, cursive",
                fontSize: "1.5rem",
                lineHeight: 1.1,
              }}
            >
              Creamy Delight
            </span>
            <span className="text-xs font-body text-muted-foreground tracking-[0.2em] uppercase">
              By F.K
            </span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            data-ocid="nav.link"
          >
            Home
          </Link>
          <Link
            to="/shop"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            data-ocid="nav.link"
          >
            Shop
          </Link>
          {customer ? (
            <div className="flex items-center gap-4">
              <Link
                to="/my-orders"
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                data-ocid="nav.link"
              >
                My Orders
              </Link>
              <span className="text-sm text-muted-foreground">
                Hi, {customer.name.split(" ")[0]}
              </span>
              <button
                type="button"
                onClick={logout}
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                data-ocid="nav.link"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              data-ocid="nav.link"
            >
              Login
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Link to="/cart" data-ocid="nav.link">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5 text-primary" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </Button>
          </Link>

          <button
            type="button"
            className="md:hidden p-2 rounded-lg hover:bg-muted"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-4 flex flex-col gap-3">
          <Link
            to="/"
            className="text-sm font-medium py-2"
            onClick={() => setMenuOpen(false)}
            data-ocid="nav.link"
          >
            Home
          </Link>
          <Link
            to="/shop"
            className="text-sm font-medium py-2"
            onClick={() => setMenuOpen(false)}
            data-ocid="nav.link"
          >
            Shop
          </Link>
          {customer ? (
            <>
              <Link
                to="/my-orders"
                className="text-sm font-medium py-2"
                onClick={() => setMenuOpen(false)}
                data-ocid="nav.link"
              >
                My Orders
              </Link>
              <span className="text-sm text-muted-foreground py-1">
                Hi, {customer.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                }}
                className="text-sm font-medium py-2 text-left"
                data-ocid="nav.link"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="text-sm font-medium py-2"
              onClick={() => setMenuOpen(false)}
              data-ocid="nav.link"
            >
              Login
            </Link>
          )}
          <Link
            to="/cart"
            className="text-sm font-medium py-2"
            onClick={() => setMenuOpen(false)}
            data-ocid="nav.link"
          >
            Cart ({totalItems})
          </Link>
        </div>
      )}
    </header>
  );
}

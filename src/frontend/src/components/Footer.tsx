import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { type AdminSettings, getAdminSettings } from "../utils/localStore";

export default function Footer() {
  const year = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  const [settings, setSettings] = useState<AdminSettings>(getAdminSettings);

  useEffect(() => {
    const handler = () => setSettings(getAdminSettings());
    window.addEventListener("adminSettingsUpdated", handler);
    return () => window.removeEventListener("adminSettingsUpdated", handler);
  }, []);

  const siteName = settings.websiteName || "Creamy Delight By F.K";
  const description =
    settings.websiteDescription ||
    "Creamy Delight By F.K is a modern premium bakery offering freshly baked cakes, delicious pastries, and refreshing beverages made with high-quality ingredients and utmost hygiene.";
  const email = settings.emailId || "hello@creamydelight.com";
  const phone = settings.contactNumber || "+91 98765 43210";
  const address = settings.businessAddress || "123 Bakery Lane, Sweet City";
  const terms =
    settings.termsConditions ||
    "All orders are freshly prepared after confirmation. Please allow 1 to 2 hours for order preparation. Delivery or pickup time may vary depending on order quantity and availability.";

  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand & Description */}
          <div className="md:col-span-1">
            <div className="font-display text-2xl font-bold text-primary mb-2">
              {siteName}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-widest mb-4 text-foreground">
              Quick Links
            </h4>
            <div className="flex flex-col gap-2">
              <Link
                to="/"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Home
              </Link>
              <Link
                to="/shop"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Shop
              </Link>
              <Link
                to="/cart"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Cart
              </Link>
              <Link
                to="/my-orders"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                My Orders
              </Link>
              <Link
                to="/login"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Login
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-widest mb-4 text-foreground">
              Contact Us
            </h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span>📧 {email}</span>
              <span>📞 {phone}</span>
              <span>📍 {address}</span>
            </div>
          </div>
        </div>

        {/* Terms & Conditions */}
        <div className="border-t border-border mt-8 pt-6">
          <h5 className="text-xs font-semibold uppercase tracking-widest text-foreground mb-2">
            Terms &amp; Conditions
          </h5>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-3xl">
            {terms}
          </p>
        </div>

        <div className="border-t border-border mt-6 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            © {year} {siteName}. All rights reserved.
          </span>
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            Built with <Heart className="h-3 w-3 fill-current text-red-400" />{" "}
            using caffeine.ai
          </a>
        </div>
      </div>
    </footer>
  );
}

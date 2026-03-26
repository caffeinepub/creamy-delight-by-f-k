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
    "Freshly baked with love, every single day. Premium cakes, pastries and drinks made just for you.";
  const email = settings.emailId || "hello@creamydelight.com";
  const phone = settings.contactNumber || "+91 98765 43210";
  const address = settings.businessAddress || "123 Bakery Lane, Sweet City";

  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="font-display text-xl font-bold text-primary">
              {siteName}
            </div>
            <p className="text-sm text-muted-foreground mt-2">{description}</p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3 text-foreground">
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
                to="/login"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Login
              </Link>
              <Link
                to="/admin"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
                data-ocid="nav.link"
              >
                Admin Login
              </Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3 text-foreground">
              Contact
            </h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span>📧 {email}</span>
              <span>📞 {phone}</span>
              <span>📍 {address}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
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

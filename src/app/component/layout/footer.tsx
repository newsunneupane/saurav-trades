import { Mail, MessageCircle, MapPin, Heart } from "lucide-react";
import Link from "next/link";
import { buildCategoryTree } from "@/lib/utils";
import type { CategoryDTO, StoreSettings } from "@/lib/types";

interface Props {
  categories: CategoryDTO[];
  settings: StoreSettings;
}

export default function Footer({ categories, settings }: Props) {
  const tree = buildCategoryTree(categories);

  return (
    <footer className="relative overflow-hidden bg-linear-to-b from-[var(--ocean-panel)] to-[var(--ocean-panel-deep)]">
      {/* Background Blobs */}
      <div className="footer-blob footer-blob-1" />
      <div className="footer-blob footer-blob-2" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        {/* Main Footer Content */}
        <div className="py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">
          {/* About Section */}
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-[var(--ocean-on-panel)] mb-3 sm:mb-4">
              {settings.store_name || "Saurav Trades"}
            </h3>
            <p className="text-[var(--ocean-on-panel-muted)] text-sm sm:text-base leading-relaxed mb-4 sm:mb-6">
              Your trusted distributor of everyday household goods, supplying
              reliable after-sales service.
            </p>
            <p className="inline-flex items-center gap-2 text-[var(--ocean-on-panel-muted)] text-sm">
              <span>Made with</span>
              <Heart size={16} className="text-[var(--ocean-accent)] fill-[var(--ocean-accent)]" aria-hidden="true" />
              <span>in Nepal</span>
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-base sm:text-lg font-semibold text-[var(--ocean-on-panel)] mb-3 sm:mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2 sm:space-y-3">
              {[
                { label: "Home", href: "/" },
                { label: "Categories", href: "/categories" },
                { label: "About Us", href: "/about" },
                { label: "Contact", href: "/contact" },
                { label: "Cart", href: "/cart" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-[var(--ocean-on-panel-muted)] text-sm sm:text-base hover:text-[var(--ocean-accent)] transition-colors duration-300 py-1 touch-manipulation"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-base sm:text-lg font-semibold text-[var(--ocean-on-panel)] mb-3 sm:mb-4">
              Categories
            </h4>
            {tree.length === 0 ? (
              <p className="text-[var(--ocean-on-panel-muted)]">No categories yet</p>
            ) : (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 sm:gap-y-3">
                {tree.map((node) => (
                  <li key={node._id}>
                    <Link
                      href={`/category/${node.slug}`}
                      className="text-[var(--ocean-on-panel-muted)] text-sm sm:text-base hover:text-[var(--ocean-accent)] transition-colors duration-300 inline-block py-0.5 touch-manipulation"
                    >
                      {node.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold text-[var(--ocean-on-panel)] mb-4">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={20} className="text-[var(--ocean-accent)] shrink-0 mt-1" aria-hidden="true" />
                <span className="text-[var(--ocean-on-panel-muted)]">
                  {settings.store_address || "Nepal"}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <MessageCircle size={20} className="text-[var(--ocean-accent)] shrink-0" aria-hidden="true" />
                {settings.store_whatsapp ? (
                  <a
                    href={`https://wa.me/${settings.store_whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--ocean-on-panel-muted)] hover:text-[var(--ocean-accent)] transition-colors"
                  >
                    {settings.store_whatsapp}
                  </a>
                ) : (
                  <span className="text-[var(--ocean-on-panel-muted)]">—</span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <Mail size={20} className="text-[var(--ocean-accent)] shrink-0" aria-hidden="true" />
                {settings.store_email ? (
                  <a
                    href={`mailto:${settings.store_email}`}
                    className="text-[var(--ocean-on-panel-muted)] hover:text-[var(--ocean-accent)] transition-colors break-words"
                  >
                    {settings.store_email}
                  </a>
                ) : (
                  <span className="text-[var(--ocean-on-panel-muted)]">—</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[var(--ocean-panel-border)]"></div>

        {/* Bottom Footer */}
        <div className="py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[var(--ocean-on-panel-muted)] text-sm text-center md:text-left">
            © {new Date().getFullYear()} {settings.store_name || "Saurav Trades"}. All
            rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
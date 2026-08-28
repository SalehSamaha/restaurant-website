import { useState } from "react";
import { useApp } from "../context/AppContext";
import { siteConfig } from "../config/site";
import {
  Menu,
  X,
  UserPlus,
  LogIn,
  Crown,
  UserCircle,
  ShoppingBag,
  Globe,
} from "lucide-react";

interface NavbarProps {
  onShowLogin: () => void;
  onShowSignup: () => void;
  onShowAccount: () => void;
  onShowAdmin: () => void;
  onShowCart: () => void;
}

export default function Navbar({
  onShowLogin,
  onShowSignup,
  onShowAccount,
  onShowAdmin,
  onShowCart,
}: NavbarProps) {
  const { lang, toggleLang, t, session, isLoggedIn, isOwner, cartCount } = useApp();
  const canAccessAdmin = isOwner || (session?.isAdmin ?? false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "#home", label: t("about") },
    { href: "#hours", label: t("hours") },
    { href: "#menu", label: t("menu") },
    { href: "#delivery", label: t("deliveryTitle") },
    { href: "#location", label: t("location") },
    { href: "#contact", label: t("contact") },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-kaffix-brass/20 bg-kaffix-white/95 backdrop-blur-md shadow-luxe">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-black text-kaffix-ink tracking-tight">
            {lang === "ar" ? siteConfig.nameAr : siteConfig.name}
          </span>
          <span className="eyebrow-luxe text-[10px] bg-kaffix-ink/5 text-kaffix-brass-dark px-2 py-1 rounded-full">
            {lang === "ar" ? "كافيه" : "Cafe"}
          </span>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-7 font-bold text-base">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-kaffix-ink/80 hover:text-kaffix-ink transition-colors relative group"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-kaffix-brass group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Cart Button */}
          <button
            onClick={onShowCart}
            className="relative w-9 h-9 rounded-full bg-kaffix-ink/5 hover:bg-kaffix-ink/10 text-kaffix-ink flex items-center justify-center transition-all"
            title={t("cart")}
            aria-label={t("cart")}
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-kaffix-brass text-kaffix-ink text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center badge-bounce">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>

          {canAccessAdmin && (
            <button
              onClick={onShowAdmin}
              className="hidden sm:flex bg-kaffix-brass hover:bg-kaffix-brass/85 px-3 py-2 rounded-full font-black text-kaffix-ink text-xs transition-all items-center gap-1.5"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{t("admin")}</span>
            </button>
          )}

          {isLoggedIn ? (
            <button
              onClick={onShowAccount}
              className="bg-kaffix-ink px-3 py-2 rounded-full font-black text-kaffix-cream hover:bg-kaffix-ink/85 text-xs transition-all flex items-center gap-1.5"
            >
              <UserCircle className="w-4 h-4" />
              <span className="hidden sm:inline">
                {session?.isOwner ? (lang === "ar" ? "المالك" : "Owner") : session?.isAdmin ? (lang === "ar" ? "المدير" : "Admin") : session?.email.split("@")[0].slice(0, 10)}
              </span>
            </button>
          ) : (
            <>
              <button
                onClick={onShowSignup}
                className="hidden sm:flex bg-kaffix-ink/5 border border-kaffix-ink/15 px-3 py-2 rounded-full font-bold text-kaffix-ink hover:bg-kaffix-ink/10 text-xs transition-all items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{t("signup")}</span>
              </button>
              <button
                onClick={onShowLogin}
                className="bg-kaffix-cream px-3 py-2 rounded-full font-black text-kaffix-ink hover:bg-white text-xs transition-all flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t("login")}</span>
              </button>
            </>
          )}

          <button
            onClick={toggleLang}
            className="bg-kaffix-ink/5 border border-kaffix-ink/20 text-kaffix-ink px-3 py-2 rounded-full font-black text-xs hover:bg-kaffix-ink hover:text-kaffix-cream transition-all flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "EN" : "ع"}</span>
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden text-kaffix-ink p-1.5"
            aria-label={t("toggleMenu")}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden px-4 pb-6 border-t border-kaffix-brass/20 mt-2 pt-4 bg-kaffix-white">
          <div className="flex flex-col gap-2 font-bold">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-kaffix-ink py-2 block hover:text-kaffix-brass-dark transition-colors"
              >
                {link.label}
              </a>
            ))}
            {canAccessAdmin && (
              <button
                onClick={() => {
                  onShowAdmin();
                  setMobileOpen(false);
                }}
                className="bg-kaffix-brass px-3 py-2 rounded-xl font-black text-kaffix-ink text-sm flex items-center gap-2"
              >
                <Crown className="w-4 h-4" />
                {t("admin")}
              </button>
            )}
            {!isLoggedIn && (
              <button
                onClick={() => {
                  onShowSignup();
                  setMobileOpen(false);
                }}
                className="sm:hidden bg-kaffix-ink/5 border border-kaffix-ink/15 px-3 py-2 rounded-xl font-bold text-kaffix-ink text-sm flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                {t("signup")}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

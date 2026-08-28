import { useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";
import { Star, Search, Plus, ShoppingCart, MessageSquare, X, Diamond } from "lucide-react";
import ReviewsModal from "./ReviewsModal";
import { trackGrowthEvent } from "../lib/analytics";
import { effectivePrice, hasDiscount } from "../utils/pricing";

export default function Menu() {
  const {
    menuData,
    lang,
    t,
    favorites,
    toggleFavorite,
    addToCart,
    showToast,
    isLoggedIn,
    getItemAverageRating,
    getItemReviews,
    session,
  } = useApp();
  const isStaff = session?.isOwner || session?.isAdmin || false;

  const [currentCategory, setCurrentCategory] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [reviewItemId, setReviewItemId] = useState<string | null>(null);
  const hasTrackedMenuView = useRef(false);

  const filteredBySearch = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();
    return menuData.flatMap((cat, catIdx) =>
      cat.items
        .filter(
          (item) =>
            item.nameAr.toLowerCase().includes(q) ||
            item.nameEn.toLowerCase().includes(q)
        )
        .map((item) => ({ ...item, catIdx, catName: lang === "ar" ? cat.nameAr : cat.nameEn }))
    );
  }, [searchQuery, menuData, lang]);

  const currentItems = menuData[currentCategory]?.items || [];
  const currency = t("currency");

  const handleFavorite = (itemId: string) => {
    if (!isLoggedIn) {
      showToast(t("login") + "!", "info");
      return;
    }
    const added = toggleFavorite(itemId);
    showToast(added ? t("favoriteAdded") : t("favoriteRemoved"));
  };

  const handleAddToCart = (itemId: string) => {
    addToCart(itemId);
    trackGrowthEvent("menu_view", { action: "add_to_cart", itemId });
    showToast(t("addedToCart"));
  };

  const handleMenuView = () => {
    if (hasTrackedMenuView.current || isStaff) return;
    hasTrackedMenuView.current = true;
    trackGrowthEvent("menu_view", { action: "menu_opened" });
  };

  return (
    <section
      id="menu"
      className="py-16 bg-kaffix-latte"
      onMouseEnter={handleMenuView}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="eyebrow-luxe text-kaffix-brass block mb-3">
            {lang === "ar" ? "قائمتنا المختارة" : "Our Selection"}
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-kaffix-ink mb-4 tracking-tight">
            {t("menu")}
          </h2>
          <div className="divider-luxe text-kaffix-brass mb-4">
            <Diamond className="w-2.5 h-2.5 fill-kaffix-brass" />
          </div>
          <p className="text-kaffix-ink/70 text-sm md:text-base max-w-xl mx-auto">
            {lang === "ar"
              ? "اختر من قائمة متنوعة من المشروبات والوجبات المعدة بعناية"
              : "Choose from our diverse selection of carefully crafted drinks and meals"}
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto mb-8"
        >
          <div className="relative">
            <Search className="absolute top-1/2 -translate-y-1/2 start-4 w-4.5 h-4.5 text-kaffix-ink/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearch(true);
              }}
              onFocus={() => setShowSearch(true)}
              placeholder={t("search")}
              className="w-full ps-12 pe-10 py-3.5 rounded-full bg-kaffix-cream text-kaffix-ink placeholder-kaffix-ink/35 border border-kaffix-cream/0 focus:border-kaffix-brass/60 outline-none shadow-luxe font-medium transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setShowSearch(false);
                }}
                className="absolute top-1/2 -translate-y-1/2 end-3 w-7 h-7 rounded-full bg-kaffix-ink/5 hover:bg-kaffix-ink/10 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-kaffix-ink/70" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          <AnimatePresence>
            {showSearch && searchQuery.trim() && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-2 bg-kaffix-cream rounded-2xl shadow-luxe overflow-hidden max-h-96 overflow-y-auto"
              >
                {filteredBySearch && filteredBySearch.length > 0 ? (
                  <>
                    <div className="px-4 py-2.5 text-kaffix-ink/60 eyebrow-luxe text-[10px] border-b border-kaffix-line">
                      {t("searchResults")} ({filteredBySearch.length})
                    </div>
                    {filteredBySearch.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 hover:bg-kaffix-ink/[0.03] transition-colors border-b border-kaffix-line last:border-b-0"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-kaffix-ink truncate flex items-center gap-1.5">
                            {lang === "ar" ? item.nameAr : item.nameEn}
                            {item.isAvailable === false && (
                              <span className="text-[8px] font-black bg-kaffix-ink text-kaffix-cream px-1 py-0.5 rounded-full flex-shrink-0">
                                {lang === "ar" ? "نفد" : "SOLD OUT"}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-kaffix-brown mt-0.5">{item.catName}</div>
                        </div>
                        <div className="flex items-center gap-2 ms-2">
                          {hasDiscount(item) ? (
                            <span className="flex flex-col items-end leading-tight" dir="ltr">
                              <span className="text-[10px] font-bold text-kaffix-ink/40 line-through">{item.price} {currency}</span>
                              <span className="text-sm font-black text-kaffix-maroon">{effectivePrice(item)} {currency}</span>
                            </span>
                          ) : (
                            <span className="text-sm font-black text-kaffix-ink/80" dir="ltr">
                              {item.price} {currency}
                            </span>
                          )}
                          <button
                            onClick={() => item.isAvailable !== false && handleAddToCart(item.id)}
                            disabled={item.isAvailable === false}
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                              item.isAvailable === false
                                ? "bg-kaffix-ink/15 text-kaffix-ink/30 cursor-not-allowed"
                                : "bg-kaffix-ink text-kaffix-cream hover:bg-kaffix-brass hover:scale-125 hover:-translate-y-1"
                            }`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="p-6 text-center text-kaffix-ink/50 font-medium">
                    {t("noResults")}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Category Tabs */}
        {!searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 flex flex-wrap justify-center gap-1 sm:gap-2 max-w-5xl mx-auto border-b border-kaffix-cream/15 pb-1"
          >
            {menuData.map((cat, idx) => {
              const active = currentCategory === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentCategory(idx)}
                  className={`relative px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold tracking-wide uppercase transition-colors ${
                    active ? "text-kaffix-ink" : "text-kaffix-ink/50 hover:text-kaffix-ink/80"
                  }`}
                >
                  {lang === "ar" ? cat.nameAr : cat.nameEn}
                  <span className="ms-1.5 text-[10px] opacity-60">({cat.items.length})</span>
                  {active && (
                    <motion.span
                      layoutId="menu-tab-underline"
                      className="absolute left-2 right-2 -bottom-[5px] h-[2px] bg-kaffix-brass rounded-full"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}

        {/* Menu Items Grid */}
        {!searchQuery && (
          <motion.div
            key={currentCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 max-w-6xl mx-auto"
          >
            <AnimatePresence mode="popLayout">
              {currentItems.map((item, index) => {
                const isFavorite = favorites.includes(item.id);
                const rating = getItemAverageRating(item.id);
                const reviewCount = getItemReviews(item.id).length;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3, delay: index * 0.03 }}
                    className={`relative flex flex-col bg-kaffix-cream rounded-2xl p-3 sm:p-4 shadow-luxe shadow-luxe-hover border border-kaffix-line hover:-translate-y-1 transition-all duration-300 group ${
                      item.isAvailable === false ? "opacity-60" : ""
                    }`}
                  >
                    {/* Favorite Star */}
                    <button
                      onClick={() => handleFavorite(item.id)}
                      className="absolute top-2 end-2 w-8 h-8 rounded-full bg-kaffix-cream/90 backdrop-blur border border-kaffix-line hover:scale-110 transition-all flex items-center justify-center z-10"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          isFavorite ? "fill-kaffix-brass text-kaffix-brass" : "text-kaffix-ink/30"
                        }`}
                      />
                    </button>

                    {/* Photo or Emoji Icon — square, fills card width */}
                    <div className="relative">
                      {item.imageUrl ? (
                        <div className="w-full aspect-square rounded-xl overflow-hidden bg-kaffix-brass/10 ring-1 ring-kaffix-line mb-3">
                          <img
                            src={item.imageUrl}
                            alt={lang === "ar" ? item.nameAr : item.nameEn}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        </div>
                      ) : (
                        <div className="w-full aspect-square rounded-xl bg-gradient-to-br from-kaffix-brass/15 to-kaffix-brown/10 ring-1 ring-kaffix-line flex items-center justify-center text-4xl mb-3">
                          {item.emoji || "☕"}
                        </div>
                      )}

                      {item.isAvailable === false && (
                        <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
                          <div className="absolute top-3.5 -start-10 w-40 rotate-[-40deg] rtl:rotate-[40deg] bg-red-600 text-white text-[11px] font-black tracking-widest py-1.5 text-center shadow-lg">
                            {lang === "ar" ? "نفد المخزون" : "SOLD OUT"}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-start gap-1.5 flex-wrap mb-1">
                      <h3 className="text-sm sm:text-base font-black text-kaffix-ink line-clamp-1">
                        {lang === "ar" ? item.nameAr : item.nameEn}
                      </h3>
                      {item.isNew && (
                        <span className="text-[9px] font-black border border-kaffix-brass text-kaffix-brass px-1.5 py-0.5 rounded-full tracking-wide">
                          {t("newBadge")}
                        </span>
                      )}
                      {item.isPopular && (
                        <span className="text-[9px] font-black bg-kaffix-maroon text-kaffix-cream px-1.5 py-0.5 rounded-full tracking-wide">
                          {t("popularBadge")}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => setReviewItemId(item.id)}
                      className="flex items-center gap-1 mb-3 text-xs text-kaffix-ink/50 hover:text-kaffix-ink/80 transition-colors"
                      title={t("reviews")}
                    >
                      {rating > 0 ? (
                        <>
                          <Star className="w-3 h-3 fill-kaffix-brass text-kaffix-brass" />
                          <span className="font-bold text-kaffix-ink/70">{rating.toFixed(1)}</span>
                          <span className="opacity-70">({reviewCount})</span>
                        </>
                      ) : (
                        <>
                          <MessageSquare className="w-3 h-3" />
                          <span>{t("reviews")}</span>
                        </>
                      )}
                    </button>

                    <div className="mt-auto pt-2.5 border-t border-kaffix-line flex items-center justify-between gap-2">
                      {hasDiscount(item) ? (
                        <div className="whitespace-nowrap" dir="ltr">
                          <span className="text-[11px] font-bold text-kaffix-ink/40 line-through me-1.5">{item.price} {currency}</span>
                          <span className="font-black text-sm sm:text-base text-kaffix-maroon">{effectivePrice(item)}</span>
                          <span className="text-[10px] font-bold text-kaffix-ink/40 ms-1">{currency}</span>
                        </div>
                      ) : (
                        <div
                          className="whitespace-nowrap font-black text-sm sm:text-base text-kaffix-ink"
                          dir="ltr"
                        >
                          {item.price}
                          <span className="text-[10px] font-bold text-kaffix-ink/40 ms-1">{currency}</span>
                        </div>
                      )}
                      <button
                        onClick={() => item.isAvailable !== false && handleAddToCart(item.id)}
                        disabled={item.isAvailable === false}
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm flex-shrink-0 ${
                          item.isAvailable === false
                            ? "bg-kaffix-ink/15 text-kaffix-ink/30 cursor-not-allowed"
                            : "bg-kaffix-ink hover:bg-kaffix-brass text-kaffix-cream hover:scale-125 hover:-translate-y-1 hover:shadow-lg"
                        }`}
                        title={item.isAvailable === false ? (lang === "ar" ? "نفد المخزون" : "Sold out") : t("addToCart")}
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {reviewItemId && (
        <ReviewsModal itemId={reviewItemId} onClose={() => setReviewItemId(null)} />
      )}
    </section>
  );
}

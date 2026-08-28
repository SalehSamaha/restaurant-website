import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { Sparkles } from "lucide-react";

export default function SpecialsBanner() {
  const { dailySpecials, menuData, lang, t } = useApp();

  if (!dailySpecials.enabled || dailySpecials.items.length === 0) return null;

  // Resolve items live against menuData every render — never a stale copy.
  // If the owner changes a linked item's photo in the Menu tab, this
  // banner reflects it automatically without any extra sync logic.
  // The special price itself is deliberately owner-set and independent
  // of the live menu price (it IS the discount).
  const allItems = menuData.flatMap((cat) => cat.items);
  const specialItems = dailySpecials.items
    .map((special) => {
      const item = allItems.find((i) => i.id === special.itemId);
      return item ? { ...item, specialPrice: special.specialPrice } : null;
    })
    .filter((i): i is NonNullable<typeof i> => Boolean(i));

  if (specialItems.length === 0) return null;

  const currency = t("currency");

  return (
    <section className="py-10 px-4 bg-kaffix-cream">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-6"
        >
          <span className="eyebrow-luxe text-kaffix-brass-dark inline-flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3 h-3" />
            {lang === "ar" ? "عروض اليوم" : "Today's Specials"}
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-kaffix-ink">
            {lang === "ar" ? "لا تفوّت هذه" : "Don't Miss These"}
          </h2>
        </motion.div>

        <div
          className={`grid gap-4 ${
            specialItems.length === 1
              ? "grid-cols-1 max-w-sm mx-auto"
              : specialItems.length === 2
              ? "grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto"
              : "grid-cols-1 sm:grid-cols-3"
          }`}
        >
          {specialItems.map((item, index) => (
            <motion.a
              key={item.id}
              href="#menu"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="flex items-center gap-4 bg-kaffix-white rounded-2xl p-3 shadow-luxe shadow-luxe-hover border border-kaffix-brass/30 hover:-translate-y-1 transition-all"
            >
              <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-kaffix-brass/15 to-kaffix-brown/10 ring-1 ring-kaffix-line flex items-center justify-center text-2xl">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={lang === "ar" ? item.nameAr : item.nameEn}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  item.emoji || "☕"
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-kaffix-ink text-sm truncate">
                  {lang === "ar" ? item.nameAr : item.nameEn}
                </h3>
                <p className="flex items-center gap-1.5 mt-0.5" dir="ltr">
                  {item.specialPrice < item.price && (
                    <span className="text-kaffix-ink/40 text-xs line-through font-bold">
                      {item.price}
                    </span>
                  )}
                  <span className="text-kaffix-maroon font-black text-sm">{item.specialPrice}</span>
                  <span className="text-kaffix-ink/40 text-xs font-bold">{currency}</span>
                </p>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

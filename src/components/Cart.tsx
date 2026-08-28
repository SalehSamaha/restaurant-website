import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { X, Plus, Minus, Trash2, ShoppingCart, Send, MessageCircle, CheckCircle2 } from "lucide-react";
import { siteConfig } from "../config/site";
import { trackGrowthEvent } from "../lib/analytics";
import { submitOrder } from "../lib/orders";
import { effectivePrice } from "../utils/pricing";

interface Props {
  onClose: () => void;
}

export default function Cart({ onClose }: Props) {
  const {
    lang,
    t,
    cart,
    menuData,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartTotal,
    showToast,
  } = useApp();

  const currency = t("currency");
  const [customerName, setCustomerName] = useState("");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [preferredTime, setPreferredTime] = useState("");
  const [notes, setNotes] = useState("");
  const [orderSent, setOrderSent] = useState(false);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEscapeKey(onClose);

  const findItem = (id: string) => {
    for (const cat of menuData) {
      const it = cat.items.find((i) => i.id === id);
      if (it) return it;
    }
    return null;
  };

  const handleWhatsappOrder = async () => {
    if (cart.length === 0 || sending) return;
    setSending(true);

    const lineItems = cart
      .map((c) => {
        const item = findItem(c.itemId);
        if (!item) return null;
        return { name: lang === "ar" ? item.nameAr : item.nameEn, quantity: c.quantity, price: effectivePrice(item) };
      })
      .filter((x): x is { name: string; quantity: number; price: number } => x !== null);

    const itemLines = lineItems.map((li) => `• ${li.name} × ${li.quantity} = ${li.price * li.quantity} ${currency}`).join("\n");

    const code = await submitOrder({
      items: lineItems,
      total: cartTotal,
      currency,
      customerName,
      fulfillment,
      preferredTime,
      notes,
    });

    const details = [
      `🔖 *${lang === "ar" ? "رمز الطلب" : "Order code"}:* ${code}`,
      customerName && `👤 *${lang === "ar" ? "الاسم" : "Name"}:* ${customerName}`,
      `📦 *${lang === "ar" ? "الاستلام" : "Fulfilment"}:* ${fulfillment === "pickup" ? (lang === "ar" ? "استلام من المقهى" : "Pickup") : (lang === "ar" ? "توصيل — يرجى تأكيد العنوان والتكلفة" : "Delivery — please confirm address and fee")}`,
      preferredTime && `🕒 *${lang === "ar" ? "الوقت المفضل" : "Preferred time"}:* ${preferredTime}`,
      notes && `📝 *${lang === "ar" ? "ملاحظات" : "Notes"}:* ${notes}`,
    ].filter(Boolean).join("\n");
    const message = `🛒 *${lang === "ar" ? `طلب جديد من ${siteConfig.nameAr}` : `New Order from ${siteConfig.name}`}*\n\n${itemLines}\n\n${details}\n\n💰 *${lang === "ar" ? "المجموع" : "Total"}*: ${cartTotal} ${currency}`;
    const phone = siteConfig.whatsappNumber;
    trackGrowthEvent("order_click", { items: cart.length, total: cartTotal });
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
    clearCart();
    showToast(lang === "ar" ? "تم إرسال الطلب عبر واتساب" : "Order sent via WhatsApp");
    setOrderCode(code);
    setOrderSent(true);
    setSending(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-end z-[200]"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: lang === "ar" ? -400 : 400 }}
        animate={{ x: 0 }}
        exit={{ x: lang === "ar" ? -400 : 400 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-modal-title"
        className="bg-kaffix-cream text-kaffix-ink w-full max-w-md h-full shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="p-5 bg-kaffix-green text-kaffix-ink flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6" />
            <h3 id="cart-modal-title" className="text-xl font-black">{t("cart")}</h3>
            <span className="bg-kaffix-brass text-kaffix-ink text-xs font-black px-2 py-0.5 rounded-full">
              {cart.length}
            </span>
          </div>
          <button onClick={onClose} aria-label={t("close")} className="hover:text-kaffix-brass transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {orderSent ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <CheckCircle2 className="w-20 h-20 mb-4 text-green-600" />
              <p className="font-black text-lg text-kaffix-ink">
                {lang === "ar" ? "تم إرسال طلبك!" : "Order sent!"}
              </p>
              <p className="text-sm mt-2 text-kaffix-ink/60 max-w-xs">
                {lang === "ar"
                  ? "افتحنا واتساب برسالتك. أكمل الإرسال هناك وسنتواصل معك لتأكيد الطلب."
                  : "We opened WhatsApp with your order. Finish sending it there and we'll confirm shortly."}
              </p>
              {orderCode && (
                <div className="mt-4 rounded-2xl border-2 border-dashed border-kaffix-brass/50 bg-kaffix-brass/10 px-5 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-kaffix-ink/50">
                    {lang === "ar" ? "رمز طلبك — قدّمه عند الاستلام" : "Your order code — show it at pickup/delivery"}
                  </p>
                  <p className="text-2xl font-black tracking-widest text-kaffix-ink">{orderCode}</p>
                </div>
              )}
              <button
                onClick={() => {
                  setOrderSent(false);
                  setOrderCode(null);
                  onClose();
                }}
                className="mt-5 rounded-xl bg-kaffix-ink px-5 py-2.5 text-sm font-black text-kaffix-cream"
              >
                {t("close")}
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-kaffix-ink/40">
              <ShoppingCart className="w-20 h-20 mb-4 opacity-30" />
              <p className="font-black text-lg">{t("emptyCart")}</p>
              <p className="text-sm mt-2 opacity-70">
                {lang === "ar" ? "ابدأ بإضافة عناصر من قائمة الطعام" : "Start adding items from the menu"}
              </p>
            </div>
          ) : (
            cart.map((cartItem) => {
              const item = findItem(cartItem.itemId);
              if (!item) return null;
              return (
                <motion.div
                  key={cartItem.itemId}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white rounded-2xl p-3 shadow-luxe border border-kaffix-line flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-kaffix-brass/15 to-kaffix-brown/10 flex items-center justify-center text-xl flex-shrink-0">
                    {item.emoji || "☕"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-sm text-kaffix-ink line-clamp-1">
                      {lang === "ar" ? item.nameAr : item.nameEn}
                    </h4>
                    <p className="text-xs font-bold text-kaffix-brown" dir="ltr">
                      {effectivePrice(item)} {currency} × {cartItem.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateCartQty(cartItem.itemId, cartItem.quantity - 1)}
                      aria-label={t("decreaseQty")}
                      className="w-7 h-7 rounded-full bg-kaffix-ink/5 hover:bg-kaffix-ink/10 flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-black text-sm w-6 text-center">{cartItem.quantity}</span>
                    <button
                      onClick={() => updateCartQty(cartItem.itemId, cartItem.quantity + 1)}
                      aria-label={t("increaseQty")}
                      className="w-7 h-7 rounded-full bg-kaffix-ink text-kaffix-cream hover:bg-kaffix-brass flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(cartItem.itemId)}
                    aria-label={t("removeFromCart")}
                    className="w-7 h-7 rounded-full bg-kaffix-maroon/10 hover:bg-kaffix-maroon/20 text-kaffix-maroon flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-4 border-t border-kaffix-line bg-white space-y-3">
            <div className="rounded-2xl bg-kaffix-ink/[0.035] border border-kaffix-line p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-black text-kaffix-ink">{lang === "ar" ? "تفاصيل الطلب" : "Order details"}</p>
                <span className="text-[10px] font-bold text-kaffix-ink/45">{lang === "ar" ? "اختياري" : "Optional"}</span>
              </div>
              <label htmlFor="cart-customer-name" className="sr-only">{lang === "ar" ? "اسمك" : "Your name"}</label>
              <input
                id="cart-customer-name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={lang === "ar" ? "اسمك" : "Your name"}
                className="w-full rounded-xl border border-kaffix-line bg-white px-3 py-2 text-sm outline-none focus:border-kaffix-brass"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setFulfillment("pickup")}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${fulfillment === "pickup" ? "border-kaffix-brass bg-kaffix-brass/15 text-kaffix-ink" : "border-kaffix-line bg-white text-kaffix-ink/60"}`}
                >
                  {lang === "ar" ? "استلام" : "Pickup"}
                </button>
                <button
                  onClick={() => setFulfillment("delivery")}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${fulfillment === "delivery" ? "border-kaffix-brass bg-kaffix-brass/15 text-kaffix-ink" : "border-kaffix-line bg-white text-kaffix-ink/60"}`}
                >
                  {lang === "ar" ? "توصيل" : "Delivery"}
                </button>
              </div>
              <label htmlFor="cart-preferred-time" className="sr-only">{lang === "ar" ? "وقت الاستلام/التوصيل المفضل" : "Preferred pickup/delivery time"}</label>
              <input
                id="cart-preferred-time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                placeholder={lang === "ar" ? "وقت الاستلام/التوصيل المفضل" : "Preferred pickup/delivery time"}
                className="w-full rounded-xl border border-kaffix-line bg-white px-3 py-2 text-sm outline-none focus:border-kaffix-brass"
              />
              <label htmlFor="cart-notes" className="sr-only">{lang === "ar" ? "ملاحظات للطلب (مثال: بدون سكر)" : "Order notes (e.g. no sugar)"}</label>
              <textarea
                id="cart-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={lang === "ar" ? "ملاحظات للطلب (مثال: بدون سكر)" : "Order notes (e.g. no sugar)"}
                rows={2}
                className="w-full resize-none rounded-xl border border-kaffix-line bg-white px-3 py-2 text-sm outline-none focus:border-kaffix-brass"
              />
            </div>
            <div className="flex items-center justify-between font-black text-lg">
              <span className="text-kaffix-ink">{t("total")}</span>
              <span className="text-kaffix-ink" dir="ltr">
                {cartTotal} <span className="text-kaffix-ink/40 text-sm">{currency}</span>
              </span>
            </div>

            <button
              onClick={handleWhatsappOrder}
              disabled={sending}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3 rounded-2xl font-black flex items-center justify-center gap-2 shadow-luxe transition-all"
            >
              <MessageCircle className="w-5 h-5" />
              {sending ? (lang === "ar" ? "جارٍ الإرسال..." : "Sending...") : t("orderViaWhatsapp")}
              <Send className="w-4 h-4" />
            </button>

            <button
              onClick={clearCart}
              className="w-full bg-kaffix-maroon/10 hover:bg-kaffix-maroon/20 text-kaffix-maroon py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 text-sm transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              {t("clearCart")}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

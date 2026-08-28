import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { Star, X, MessageSquare } from "lucide-react";

interface Props {
  itemId: string;
  onClose: () => void;
}

export default function ReviewsModal({ itemId, onClose }: Props) {
  const { lang, t, menuData, getItemReviews, getItemAverageRating, addReview, isLoggedIn, showToast } = useApp();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const item = menuData.flatMap((c) => c.items).find((i) => i.id === itemId);
  const reviews = getItemReviews(itemId);
  const avgRating = getItemAverageRating(itemId);

  useEscapeKey(onClose);

  if (!item) return null;

  const handleSubmit = () => {
    if (!isLoggedIn) {
      showToast(t("login") + "!", "info");
      return;
    }
    if (!comment.trim()) {
      showToast(t("fillAllFields"), "error");
      return;
    }
    addReview(itemId, rating, comment);
    setComment("");
    setRating(5);
    showToast(lang === "ar" ? "✅ تم إرسال التقييم" : "✅ Review submitted");
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[200] p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reviews-modal-title"
        className="bg-kaffix-cream rounded-3xl p-6 sm:p-8 max-w-lg w-full text-kaffix-ink shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 id="reviews-modal-title" className="text-xl sm:text-2xl font-black">
              {lang === "ar" ? item.nameAr : item.nameEn}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(avgRating) ? "fill-kaffix-brass text-kaffix-brass" : "text-kaffix-ink/20"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-kaffix-brown">
                {avgRating > 0 ? avgRating.toFixed(1) : "—"} ({reviews.length})
              </span>
            </div>
          </div>
          <button onClick={onClose} aria-label={t("close")} className="text-2xl hover:text-kaffix-brown">
            <X />
          </button>
        </div>

        {/* Write a review */}
        <div className="bg-kaffix-ink/5 rounded-2xl p-4 mb-4">
          <h4 className="font-black mb-3 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            {t("writeReview")}
          </h4>
          <div className="flex items-center gap-1 mb-3" role="radiogroup" aria-label={t("writeReview")}>
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onMouseEnter={() => setHoverRating(s)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(s)}
                role="radio"
                aria-checked={rating === s}
                aria-label={lang === "ar" ? `${s} من ٥ نجوم` : `${s} out of 5 stars`}
                className="p-0.5"
              >
                <Star
                  className={`w-7 h-7 transition-colors ${
                    s <= (hoverRating || rating)
                      ? "fill-kaffix-brass text-kaffix-brass"
                      : "text-kaffix-ink/20"
                  }`}
                />
              </button>
            ))}
          </div>
          <label htmlFor="review-comment" className="sr-only">{t("reviewPlaceholder")}</label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("reviewPlaceholder")}
            rows={3}
            className="w-full px-3 py-2 rounded-xl border border-kaffix-line focus:border-kaffix-brass outline-none bg-white text-sm"
          />
          <button
            onClick={handleSubmit}
            disabled={!isLoggedIn}
            className="mt-2 w-full bg-kaffix-ink text-kaffix-cream py-2.5 rounded-xl font-bold hover:bg-kaffix-brass transition-colors disabled:opacity-50"
          >
            {isLoggedIn ? t("submitReview") : t("login")}
          </button>
        </div>

        {/* Existing Reviews */}
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <p className="text-center text-kaffix-brown text-sm py-4 font-bold">
              {lang === "ar" ? "لا توجد تقييمات بعد" : "No reviews yet"}
            </p>
          ) : (
            reviews.slice().reverse().map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-3 border border-kaffix-line">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-kaffix-brown">{r.userEmail.split("@")[0]}</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          s <= r.rating ? "fill-kaffix-brass text-kaffix-brass" : "text-kaffix-ink/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-kaffix-ink">{r.comment}</p>
                <p className="text-[10px] text-kaffix-brown mt-1">
                  {new Date(r.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
                </p>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
}

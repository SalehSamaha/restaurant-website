import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { X, Star, LogOut, Key, Eye, EyeOff } from "lucide-react";

export default function AccountModal({ onClose }: { onClose: () => void }) {
  const {
    t,
    lang,
    session,
    users,
    favorites,
    menuData,
    logout,
    resetPassword,
    showToast,
    toggleFavorite,
  } = useApp();

  const [showReset, setShowReset] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [resetError, setResetError] = useState("");

  if (!session) return null;

  const user = users.find((u) => u.email === session.email);
  const signupDate = user?.createdAt ? new Date(user.createdAt) : new Date();
  const isAdmin = session.isAdmin;
  const isOwner = session.isOwner;
  const currency = t("currency");

  const favItems = menuData.flatMap((cat, catIdx) =>
    cat.items.filter((i) => favorites.includes(i.id)).map((i) => ({ ...i, catIdx }))
  );

  const handleReset = async () => {
  setResetError("");
  if (!newPass || !confirmPass) {
    setResetError(t("fillAllFields"));
    return;
  }
  if (newPass !== confirmPass) {
    setResetError(t("passwordsDontMatch"));
    return;
  }
  const r = await resetPassword(newPass);
  if (r.success) {
    showToast(t("passwordChanged"));
    setShowReset(false);
    setNewPass("");
    setConfirmPass("");
  } else {
    setResetError(r.message);
  }
};

  useEscapeKey(onClose);

  const handleLogout = () => {
    logout();
    showToast(t("logout"));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[150] p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        className="bg-kaffix-cream rounded-3xl p-6 sm:p-8 max-w-lg w-full text-kaffix-ink shadow-2xl flex flex-col max-h-[92vh]"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 id="account-modal-title" className="text-2xl font-black">{t("myAccount")}</h3>
          <button onClick={onClose} aria-label={t("close")} className="text-3xl hover:text-kaffix-brown">
            <X />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto flex-1 pb-2">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-kaffix-ink text-kaffix-cream mx-auto flex items-center justify-center text-3xl font-black shadow-lg">
            {isAdmin ? "👑" : session.email.charAt(0).toUpperCase()}
          </div>

          {/* Info */}
          <div className="bg-kaffix-ink/5 rounded-2xl p-4 space-y-2.5 border border-kaffix-line text-sm">
            <div className="flex justify-between items-center border-b border-kaffix-line pb-2 gap-1">
              <span className="font-bold text-kaffix-brown">{t("email")}</span>
              <span className="font-medium break-all" dir="ltr">
                {session.email}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-kaffix-line pb-2">
              <span className="font-bold text-kaffix-brown">{t("memberSince")}</span>
              <span className="font-medium">
                {signupDate.toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-kaffix-brown">{t("accountType")}</span>
              <span className="font-medium">{isOwner ? t("ownerAccount") : isAdmin ? t("adminAccount") : t("customer")}</span>
            </div>
          </div>

          {/* Reset Password (customer only) */}
          {!isAdmin && !showReset && (
            <button
              onClick={() => setShowReset(true)}
              className="w-full bg-kaffix-ink text-kaffix-cream py-2.5 rounded-xl font-bold hover:bg-kaffix-brass transition-colors flex items-center justify-center gap-2 text-sm"
            >
              <Key className="w-4 h-4" />
              {t("resetPassword")}
            </button>
          )}

          {/* Favorites */}
          <div className="border-t border-kaffix-line pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 fill-kaffix-brass text-kaffix-brass" />
              <h4 className="font-black text-base">
                {t("myFavorites")} ({favItems.length})
              </h4>
            </div>

            {favItems.length === 0 ? (
              <div className="text-center py-4 text-kaffix-ink/50 text-xs font-bold bg-white/40 rounded-2xl border border-dashed border-kaffix-line">
                <Star className="w-6 h-6 mx-auto mb-1 text-kaffix-ink/20" />
                <span>{t("noFavoritesYet")}</span>
              </div>
            ) : (
              <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 max-h-48 overflow-y-auto">
                {favItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-white rounded-xl p-3 shadow-sm border border-kaffix-line"
                  >
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-black text-kaffix-ink line-clamp-1">
                        {lang === "ar" ? item.nameAr : item.nameEn}
                      </h5>
                      <span className="text-[11px] font-mono font-bold text-kaffix-brown" dir="ltr">
                        {item.price} {currency}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        toggleFavorite(item.id);
                        showToast(t("favoriteRemoved"));
                      }}
                      aria-label={t("removeFavorite")}
                      className="ms-2 text-kaffix-brass hover:scale-110 transition-transform"
                    >
                      <Star className="w-4 h-4 fill-kaffix-brass" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {showReset && (
            <div className="bg-white rounded-2xl p-4 border border-kaffix-line space-y-3">
              <h5 className="font-black">{t("resetPassword")}</h5>
              <div className="relative">
                <label htmlFor="account-new-password" className="sr-only">{t("newPassword")}</label>
                <input
                  id="account-new-password"
                  type={showNew ? "text" : "password"}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder={t("newPassword")}
                  className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white pe-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  aria-label={showNew ? t("hidePassword") : t("showPassword")}
                  className="absolute top-1/2 -translate-y-1/2 end-3 text-kaffix-ink/50"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative">
                <label htmlFor="account-confirm-password" className="sr-only">{t("confirmNewPassword")}</label>
                <input
                  id="account-confirm-password"
                  type={showConf ? "text" : "password"}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder={t("confirmNewPassword")}
                  className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white pe-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConf(!showConf)}
                  aria-label={showConf ? t("hidePassword") : t("showPassword")}
                  className="absolute top-1/2 -translate-y-1/2 end-3 text-kaffix-ink/50"
                >
                  {showConf ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {resetError && (
                <p className="text-xs text-red-600 font-bold bg-red-50 p-2 rounded-lg">{resetError}</p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="flex-1 bg-kaffix-ink text-kaffix-cream py-2 rounded-xl font-bold text-sm hover:bg-kaffix-brass transition-colors"
                >
                  {t("save")}
                </button>
                <button
                  onClick={() => {
                    setShowReset(false);
                    setResetError("");
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl font-bold text-sm"
                >
                  {t("cancelBtn")}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-kaffix-line">
          <button
            onClick={handleLogout}
            className="w-full bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            {t("logout")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

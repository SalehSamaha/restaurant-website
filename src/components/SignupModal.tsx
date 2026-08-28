import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { X, Eye, EyeOff, UserPlus } from "lucide-react";

interface Props {
  onClose: () => void;
  onSwitchToLogin: () => void;
}

export default function SignupModal({ onClose, onSwitchToLogin }: Props) {
  const { t, signup, showToast } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  useEscapeKey(onClose);

  const handleSubmit = async () => {
    setError("");
    if (!email || !password || !confirm) {
      setError(t("fillAllFields"));
      return;
    }
    if (password !== confirm) {
      setError(t("passwordsDontMatch"));
      return;
    }
    if (password.length < 4) {
      setError(t("fillAllFields"));
      return;
    }
    const result = await signup(email, password);
    if (result.success) {
      showToast(t("signupSuccess"));
      setTimeout(() => {
        onClose();
        onSwitchToLogin();
      }, 1000);
    } else {
      setError(result.message);
    }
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
        aria-labelledby="signup-modal-title"
        className="bg-kaffix-cream rounded-3xl p-6 sm:p-8 max-w-md w-full text-kaffix-ink shadow-2xl max-h-[95vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 id="signup-modal-title" className="text-2xl font-black flex items-center gap-2">
            <UserPlus className="w-6 h-6" />
            {t("signup")}
          </h3>
          <button onClick={onClose} aria-label={t("close")} className="text-3xl hover:text-kaffix-brown">
            <X />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="signup-email" className="block text-sm font-bold mb-1.5">{t("email")}</label>
            <input
              id="signup-email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-kaffix-line focus:border-kaffix-brass outline-none bg-white"
              placeholder="username / email@example.com"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-sm font-bold mb-1.5">{t("password")}</label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-kaffix-line focus:border-kaffix-brass outline-none bg-white pe-12"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-kaffix-ink/50 hover:text-kaffix-ink"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block text-sm font-bold mb-1.5">{t("confirmPassword")}</label>
            <div className="relative">
              <input
                id="signup-confirm"
                type={showConfirm ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="w-full px-4 py-3 rounded-xl border border-kaffix-line focus:border-kaffix-brass outline-none bg-white pe-12"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? t("hidePassword") : t("showPassword")}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-kaffix-ink/50 hover:text-kaffix-ink"
              >
                {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-kaffix-ink text-kaffix-cream py-3.5 rounded-xl font-bold text-lg hover:bg-kaffix-brass transition-all shadow-md"
          >
            {t("signupBtn")}
          </button>

          {error && (
            <p className="text-center text-sm font-bold text-red-600 bg-red-50 py-2 rounded-lg">
              {error}
            </p>
          )}

          <p className="text-center text-sm text-kaffix-brown">
            {t("alreadyHaveAccount")}{" "}
            <button
              onClick={onSwitchToLogin}
              className="text-kaffix-brass-dark font-bold hover:underline"
            >
              {t("login")}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

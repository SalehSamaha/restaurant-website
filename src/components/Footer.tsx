import { useApp } from "../context/AppContext";
import { siteConfig } from "../config/site";

interface Props {
  onShowPrivacy: () => void;
  onShowTerms: () => void;
}

export default function Footer({ onShowPrivacy, onShowTerms }: Props) {
  const { lang, t } = useApp();

  return (
    <footer className="bg-kaffix-darker-green py-10 text-center text-kaffix-ink/70 text-sm border-t border-kaffix-line">
      <div className="mb-3 flex justify-center items-center gap-1.5">
        <span className="text-2xl font-black text-kaffix-ink tracking-tight">
          {lang === "ar" ? siteConfig.nameAr : siteConfig.name}
        </span>
        <span className="text-xs text-kaffix-brown font-bold">
          {lang === "ar" ? "كافيه" : "Cafe"}
        </span>
      </div>
      <p className="font-medium px-4">
        &copy; {lang === "ar" ? siteConfig.nameAr : siteConfig.name} - {t("rights")} •{" "}
        {new Date().getFullYear()}
      </p>
      <div className="mt-3 flex justify-center items-center gap-4 text-xs font-semibold">
        <button onClick={onShowPrivacy} className="hover:text-kaffix-brass-dark underline underline-offset-2">
          {lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
        </button>
        <span className="text-kaffix-ink/30">•</span>
        <button onClick={onShowTerms} className="hover:text-kaffix-brass-dark underline underline-offset-2">
          {lang === "ar" ? "شروط الاستخدام" : "Terms of Use"}
        </button>
      </div>
    </footer>
  );
}

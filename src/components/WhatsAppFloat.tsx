import { useApp } from "../context/AppContext";
import { MessageCircle } from "lucide-react";
import { siteConfig } from "../config/site";
import { trackGrowthEvent } from "../lib/analytics";

export default function WhatsAppFloat() {
  const { lang } = useApp();

  return (
    <a
      href={`https://wa.me/${siteConfig.whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackGrowthEvent("whatsapp_click", { source: "floating_button" })}
      className="fixed bottom-6 start-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 shadow-xl hover:scale-110 transition-transform group"
      aria-label="WhatsApp"
    >
      <MessageCircle className="w-7 h-7 text-white" />
      <span className="absolute start-full ms-3 bg-kaffix-green text-kaffix-ink text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        {lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
      </span>
    </a>
  );
}

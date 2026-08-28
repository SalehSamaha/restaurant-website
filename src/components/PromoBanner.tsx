import { useEffect, useState } from "react";
import { Megaphone, ArrowLeft } from "lucide-react";
import { supabase } from "../lib/supabase";
import { trackGrowthEvent } from "../lib/analytics";
import { useApp } from "../context/AppContext";

type Promotion = {
  id: string;
  title_ar: string;
  title_en: string;
  body_ar: string | null;
  body_en: string | null;
  cta_ar: string | null;
  cta_en: string | null;
  link_url: string | null;
};

export default function PromoBanner() {
  const { lang } = useApp();
  const [promotion, setPromotion] = useState<Promotion | null>(null);

  useEffect(() => {
    const today = new Date().toISOString();
    supabase
      .from("promotions")
      .select("id, title_ar, title_en, body_ar, body_en, cta_ar, cta_en, link_url")
      .eq("is_active", true)
      .lte("starts_at", today)
      .gte("ends_at", today)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setPromotion(data));
  }, []);

  if (!promotion) return null;
  const title = lang === "ar" ? promotion.title_ar : promotion.title_en;
  const body = lang === "ar" ? promotion.body_ar : promotion.body_en;
  const cta = lang === "ar" ? promotion.cta_ar : promotion.cta_en;

  return (
    <section className="bg-kaffix-brass px-4 py-3 text-kaffix-ink shadow-sm">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-start">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 shrink-0" />
          <p className="text-sm font-black">{title}{body ? <span className="font-medium"> — {body}</span> : null}</p>
        </div>
        {promotion.link_url && (
          <a
            href={promotion.link_url}
            onClick={() => trackGrowthEvent("menu_view", { source: "promotion", promotionId: promotion.id })}
            className="inline-flex items-center gap-1 rounded-full bg-kaffix-ink px-3 py-1.5 text-xs font-black text-kaffix-cream transition-transform hover:scale-105"
          >
            {cta || (lang === "ar" ? "اكتشف العرض" : "View offer")} <ArrowLeft className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </section>
  );
}

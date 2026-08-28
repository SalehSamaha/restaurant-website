import { useEffect, useMemo, useState } from "react";
import { BarChart3, ClipboardCheck, Copy, ExternalLink, Megaphone, Plus, QrCode, Quote, RefreshCw, Star, Trash2, type LucideIcon } from "lucide-react";
import { supabase } from "../lib/supabase";
import { siteConfig } from "../config/site";
import { useApp } from "../context/AppContext";

type EventRow = { event_type: string; session_id: string; created_at: string };
type Promotion = {
  id: string; title_ar: string; title_en: string; body_ar: string | null; body_en: string | null;
  cta_ar: string | null; cta_en: string | null; link_url: string | null; starts_at: string; ends_at: string; is_active: boolean;
};
type CaseStudy = { id: string; title: string; before_summary: string | null; after_summary: string | null; testimonial: string | null; client_name: string | null; results: Record<string, string | number>; created_at: string; is_published: boolean };
type Metric = { label: string; value: number; icon: LucideIcon };

const defaultTasks = [
  { en: "Confirm Google name, address, phone, hours, and website match the site", ar: "تأكد أن الاسم والعنوان والهاتف وأوقات العمل والموقع على غوغل مطابقة للموقع" },
  { en: "Upload at least 3 fresh photos to Google Business Profile", ar: "ارفع 3 صور جديدة على الأقل إلى ملف النشاط التجاري على غوغل" },
  { en: "Publish one Google offer or update post", ar: "انشر عرضًا أو منشور تحديث واحد على غوغل" },
  { en: "Check the QR code works using mobile data", ar: "تأكد أن رمز QR يعمل باستخدام بيانات الجوال" },
  { en: "Reply to every Google review respectfully", ar: "رد على كل تقييم على غوغل باحترافية" },
  { en: "Choose and publish this month's promotion", ar: "اختر وانشر عرض هذا الشهر" },
  { en: "Record results and ask the owner for a testimonial", ar: "سجّل النتائج واطلب من صاحب المقهى شهادة رأي" },
];

function nowForDatetimeInput(): string {
  const now = new Date();
  now.setSeconds(0, 0);
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

const blankPromotion = () => ({ titleAr: "", titleEn: "", bodyAr: "", bodyEn: "", ctaAr: "", ctaEn: "", linkUrl: "#menu", startsAt: nowForDatetimeInput(), endsAt: "" });

export default function GrowthCenter() {
  const { lang, showToast } = useApp();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [tasks, setTasks] = useState<Record<string, boolean>>({});
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [loading, setLoading] = useState(true);
  const [promotion, setPromotion] = useState(blankPromotion());
  const [caseStudy, setCaseStudy] = useState({ title: "", before: "", after: "", testimonial: "", clientName: "" });
  const monthKey = new Date().toISOString().slice(0, 7);

  const load = async () => {
    setLoading(true);
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const [eventsResult, promotionsResult, checklistResult, casesResult] = await Promise.all([
      supabase.from("growth_events").select("event_type, session_id, created_at").gte("created_at", monthStart.toISOString()),
      supabase.from("promotions").select("*").order("created_at", { ascending: false }).limit(12),
      supabase.from("growth_checklists").select("tasks").eq("month_key", monthKey).maybeSingle(),
      supabase.from("case_studies").select("*").order("created_at", { ascending: false }).limit(10),
    ]);
    if (eventsResult.data) setEvents(eventsResult.data);
    if (promotionsResult.data) setPromotions(promotionsResult.data);
    if (checklistResult.data?.tasks) setTasks(checklistResult.data.tasks as Record<string, boolean>);
    if (casesResult.data) setCaseStudies(casesResult.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const metrics = useMemo(() => {
    const count = (type: string) => events.filter((event) => event.event_type === type).length;
    return {
      visits: new Set(events.filter((event) => event.event_type === "site_visit").map((event) => event.session_id)).size,
      menuViews: count("menu_view"),
      whatsapp: count("whatsapp_click"),
      orderClicks: count("order_click"),
      qrScans: count("qr_scan"),
      reviewClicks: count("review_click"),
    };
  }, [events]);

  const saveTasks = async (next: Record<string, boolean>) => {
    setTasks(next);
    const { error } = await supabase.from("growth_checklists").upsert({ month_key: monthKey, tasks: next, updated_at: new Date().toISOString() }, { onConflict: "month_key" });
    if (error) showToast(lang === "ar" ? "تعذر حفظ القائمة — شغّل SQL الخاص بنظام النمو أولًا" : "Could not save checklist — run the Growth System SQL first", "error");
  };

  const createPromotion = async () => {
    if (!promotion.titleAr.trim() || !promotion.titleEn.trim() || !promotion.startsAt || !promotion.endsAt) {
      showToast(lang === "ar" ? "أضف العنوان بالعربية والإنجليزية وتواريخ الحملة" : "Add Arabic + English titles and campaign dates", "error");
      return;
    }
    const { error } = await supabase.from("promotions").insert({
      title_ar: promotion.titleAr, title_en: promotion.titleEn, body_ar: promotion.bodyAr || null, body_en: promotion.bodyEn || null,
      cta_ar: promotion.ctaAr || null, cta_en: promotion.ctaEn || null, link_url: promotion.linkUrl || "#menu",
      starts_at: new Date(promotion.startsAt).toISOString(), ends_at: new Date(promotion.endsAt).toISOString(), is_active: true,
    });
    if (error) { showToast(lang === "ar" ? "تعذر نشر الحملة — شغّل SQL الخاص بنظام النمو أولًا" : "Could not publish campaign — run the Growth System SQL first", "error"); return; }
    setPromotion(blankPromotion());
    showToast(lang === "ar" ? "تم نشر الحملة" : "Campaign published");
    load();
  };

  const togglePromotion = async (item: Promotion) => {
    const { error } = await supabase.from("promotions").update({ is_active: !item.is_active }).eq("id", item.id);
    if (error) { showToast(lang === "ar" ? "تعذر تحديث الحملة" : "Could not update campaign", "error"); return; }
    load();
  };

  const createCaseStudy = async () => {
    if (!caseStudy.title.trim()) { showToast(lang === "ar" ? "أضف عنوانًا لسجل النتائج" : "Add a case-study title", "error"); return; }
    const { error } = await supabase.from("case_studies").insert({
      title: caseStudy.title, before_summary: caseStudy.before || null, after_summary: caseStudy.after || null,
      testimonial: caseStudy.testimonial || null, client_name: caseStudy.clientName || null,
      results: { visits: metrics.visits, whatsappClicks: metrics.whatsapp, qrScans: metrics.qrScans, reviewClicks: metrics.reviewClicks },
    });
    if (error) { showToast(lang === "ar" ? "تعذر حفظ السجل — شغّل SQL الخاص بنظام النمو أولًا" : "Could not save case study — run the Growth System SQL first", "error"); return; }
    setCaseStudy({ title: "", before: "", after: "", testimonial: "", clientName: "" });
    showToast(lang === "ar" ? "تم حفظ السجل" : "Case study saved");
    load();
  };

  const togglePublished = async (item: CaseStudy) => {
    const { error } = await supabase.from("case_studies").update({ is_published: !item.is_published }).eq("id", item.id);
    if (error) { showToast(lang === "ar" ? "تعذر تحديث السجل" : "Could not update case study", "error"); return; }
    load();
  };

  const deleteCaseStudy = async (item: CaseStudy) => {
    const confirmed = window.confirm(
      lang === "ar" ? "حذف هذا السجل نهائيًا؟" : "Delete this case study permanently?"
    );
    if (!confirmed) return;
    const { error } = await supabase.from("case_studies").delete().eq("id", item.id);
    if (error) { showToast(lang === "ar" ? "تعذر حذف السجل" : "Could not delete case study", "error"); return; }
    load();
  };

  const copy = async (value: string, label: string) => {
    await navigator.clipboard.writeText(value);
    showToast(lang === "ar" ? `تم نسخ ${label}` : `${label} copied`);
  };

  const copyCampaignBrief = () => {
    const title = lang === "ar" ? promotion.titleAr : promotion.titleEn;
    const body = lang === "ar" ? promotion.bodyAr : promotion.bodyEn;
    copy(`Create a premium square promotional poster for ${siteConfig.name}. Headline: ${title}. Supporting text: ${body}. Use the cafe's real product image, premium editorial lighting, ${siteConfig.name} branding, and leave clear space for the price/CTA.`, lang === "ar" ? "نص الملصق" : "Poster brief");
  };

  const qrUrl = `${window.location.origin}?source=qr`;
  const completedTasks = defaultTasks.filter((_, index) => tasks[String(index)]).length;
  const metricCards: Metric[] = [
    { label: lang === "ar" ? "زيارات فريدة" : "Unique visits", value: metrics.visits, icon: BarChart3 },
    { label: lang === "ar" ? "تفاعل مع القائمة" : "Menu interactions", value: metrics.menuViews, icon: Star },
    { label: lang === "ar" ? "نقرات واتساب" : "WhatsApp clicks", value: metrics.whatsapp, icon: ExternalLink },
    { label: lang === "ar" ? "نقرات الطلب" : "Order clicks", value: metrics.orderClicks, icon: Megaphone },
    { label: lang === "ar" ? "مسح رمز QR" : "QR scans", value: metrics.qrScans, icon: QrCode },
    { label: lang === "ar" ? "نقرات التقييم" : "Review clicks", value: metrics.reviewClicks, icon: Quote },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-kaffix-cream p-4 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="text-xl font-black text-kaffix-ink">{lang === "ar" ? "مركز النمو" : "Growth Center"}</h3><p className="text-xs text-kaffix-ink/55">{lang === "ar" ? "نتائج حقيقية، عروض منظمة، وخطوات شهرية واضحة." : "Real conversion signals, organized campaigns, and a clear monthly routine."}</p></div>
        <button onClick={load} className="inline-flex items-center gap-1.5 rounded-xl border border-kaffix-line bg-white px-3 py-2 text-xs font-bold text-kaffix-ink"><RefreshCw className="h-3.5 w-3.5" /> {lang === "ar" ? "تحديث" : "Refresh"}</button>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {metricCards.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl bg-kaffix-ink p-4 text-kaffix-cream shadow-luxe"><div className="mb-2 flex items-center justify-between text-xs text-kaffix-cream/65"><span>{label}</span><Icon className="h-4 w-4 text-kaffix-brass" /></div><strong className="text-3xl text-kaffix-brass">{loading ? "—" : value}</strong><p className="mt-1 text-[10px] text-kaffix-cream/55">{lang === "ar" ? "هذا الشهر الميلادي" : "This calendar month"}</p></div>)}
      </section>

      <section className="rounded-2xl border border-kaffix-line bg-white p-4 shadow-luxe">
        <div className="mb-3 flex items-center gap-2"><ClipboardCheck className="h-5 w-5 text-kaffix-brass" /><div><h4 className="font-black text-kaffix-ink">{lang === "ar" ? "روتين ملف غوغل للأعمال" : "Google Business Profile routine"}</h4><p className="text-xs text-kaffix-ink/55">{lang === "ar" ? `${completedTasks}/${defaultTasks.length} مكتمل هذا الشهر` : `${completedTasks}/${defaultTasks.length} completed this month`}</p></div></div>
        <div className="space-y-2">
          {defaultTasks.map((task, index) => <label key={task.en} className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-kaffix-ink/[0.03]"><input type="checkbox" checked={Boolean(tasks[String(index)])} onChange={(event) => saveTasks({ ...tasks, [String(index)]: event.target.checked })} className="mt-0.5 h-4 w-4 accent-kaffix-brass" /><span className="text-sm text-kaffix-ink">{lang === "ar" ? task.ar : task.en}</span></label>)}
        </div>
      </section>

      <section className="rounded-2xl border border-kaffix-line bg-white p-4 shadow-luxe space-y-4">
        <div className="flex items-center gap-2"><Megaphone className="h-5 w-5 text-kaffix-brass" /><div><h4 className="font-black text-kaffix-ink">{lang === "ar" ? "محرك العروض" : "Promotion engine"}</h4><p className="text-xs text-kaffix-ink/55">{lang === "ar" ? "حدد عرضًا موسميًا؛ سيظهر تلقائيًا كشريط على مستوى الموقع." : "Schedule a seasonal offer; it appears as a site-wide banner automatically."}</p></div></div>
        <div className="grid gap-2 sm:grid-cols-2">
          <input value={promotion.titleAr} onChange={(e) => setPromotion({ ...promotion, titleAr: e.target.value })} placeholder={lang === "ar" ? "عنوان الحملة بالعربية" : "Arabic campaign title"} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" />
          <input value={promotion.titleEn} onChange={(e) => setPromotion({ ...promotion, titleEn: e.target.value })} placeholder={lang === "ar" ? "عنوان الحملة بالإنجليزية" : "English campaign title"} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" />
          <input value={promotion.bodyAr} onChange={(e) => setPromotion({ ...promotion, bodyAr: e.target.value })} placeholder={lang === "ar" ? "نص داعم بالعربية" : "Arabic supporting text"} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" />
          <input value={promotion.bodyEn} onChange={(e) => setPromotion({ ...promotion, bodyEn: e.target.value })} placeholder={lang === "ar" ? "نص داعم بالإنجليزية" : "English supporting text"} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" />
          <input type="datetime-local" value={promotion.startsAt} onChange={(e) => setPromotion({ ...promotion, startsAt: e.target.value })} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" />
          <input type="datetime-local" value={promotion.endsAt} onChange={(e) => setPromotion({ ...promotion, endsAt: e.target.value })} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" />
        </div>
        <p className="text-[11px] text-kaffix-ink/45">{lang === "ar" ? "يظهر الشريط على الموقع تلقائيًا بين هذين التاريخين — يبدأ افتراضيًا الآن." : "The banner appears on the site automatically between these two dates/times — defaults to right now."}</p>
        <div className="flex flex-wrap gap-2"><button onClick={createPromotion} className="inline-flex items-center gap-1.5 rounded-xl bg-kaffix-ink px-3 py-2 text-xs font-black text-kaffix-cream"><Plus className="h-3.5 w-3.5" /> {lang === "ar" ? "نشر الحملة" : "Publish campaign"}</button><button onClick={copyCampaignBrief} className="inline-flex items-center gap-1.5 rounded-xl border border-kaffix-line px-3 py-2 text-xs font-bold text-kaffix-ink"><Copy className="h-3.5 w-3.5" /> {lang === "ar" ? "نسخ نص الملصق" : "Copy poster brief"}</button></div>
        {promotions.length > 0 && <div className="space-y-2 border-t border-kaffix-line pt-3">{promotions.map((item) => <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl bg-kaffix-ink/[0.03] p-3"><div><strong className="text-sm text-kaffix-ink">{lang === "ar" ? item.title_ar : item.title_en}</strong><p className="text-[11px] text-kaffix-ink/50">{new Date(item.starts_at).toLocaleDateString()} – {new Date(item.ends_at).toLocaleDateString()}</p></div><button onClick={() => togglePromotion(item)} className="rounded-lg border border-kaffix-line px-2 py-1 text-xs font-bold">{item.is_active ? (lang === "ar" ? "إيقاف" : "Pause") : (lang === "ar" ? "تفعيل" : "Activate")}</button></div>)}</div>}
      </section>

      <section className="rounded-2xl border border-kaffix-line bg-white p-4 shadow-luxe space-y-4">
        <div className="flex items-center gap-2"><Quote className="h-5 w-5 text-kaffix-brass" /><div><h4 className="font-black text-kaffix-ink">{lang === "ar" ? "توثيق دراسة حالة" : "Case-study capture"}</h4><p className="text-xs text-kaffix-ink/55">{lang === "ar" ? "احفظ الدليل من هذا العميل بينما الأرقام والآراء لا تزال حديثة." : "Save proof from this client while the numbers and feedback are fresh."}</p></div></div>
        <div className="grid gap-2 sm:grid-cols-2"><input value={caseStudy.title} onChange={(e) => setCaseStudy({ ...caseStudy, title: e.target.value })} placeholder={lang === "ar" ? "مثال: نتائج شهر الإطلاق" : "Example: Launch month results"} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" /><input value={caseStudy.clientName} onChange={(e) => setCaseStudy({ ...caseStudy, clientName: e.target.value })} placeholder={lang === "ar" ? "اسم العميل/المقهى (اختياري)" : "Client/cafe name (optional)"} className="rounded-xl border border-kaffix-line px-3 py-2 text-sm" /><textarea value={caseStudy.before} onChange={(e) => setCaseStudy({ ...caseStudy, before: e.target.value })} placeholder={lang === "ar" ? "قبل: ما الذي كان ناقصًا أو صعبًا؟" : "Before: what was missing or difficult?"} className="min-h-20 rounded-xl border border-kaffix-line px-3 py-2 text-sm" /><textarea value={caseStudy.after} onChange={(e) => setCaseStudy({ ...caseStudy, after: e.target.value })} placeholder={lang === "ar" ? "بعد: ما الذي تغيّر؟" : "After: what changed?"} className="min-h-20 rounded-xl border border-kaffix-line px-3 py-2 text-sm" /></div>
        <textarea value={caseStudy.testimonial} onChange={(e) => setCaseStudy({ ...caseStudy, testimonial: e.target.value })} placeholder={lang === "ar" ? "رأي صاحب المقهى — احصل على الموافقة قبل النشر" : "Owner testimonial — get approval before publishing"} className="min-h-20 w-full rounded-xl border border-kaffix-line px-3 py-2 text-sm" />
        <button onClick={createCaseStudy} className="inline-flex items-center gap-1.5 rounded-xl bg-kaffix-ink px-3 py-2 text-xs font-black text-kaffix-cream"><Plus className="h-3.5 w-3.5" /> {lang === "ar" ? "حفظ الدليل" : "Save proof"}</button>
        {caseStudies.length > 0 && <div className="space-y-2 border-t border-kaffix-line pt-3">{caseStudies.map((item) => <div key={item.id} className="flex items-start justify-between gap-3 rounded-xl bg-kaffix-ink/[0.03] p-3"><div className="min-w-0"><strong className="text-sm text-kaffix-ink">{item.title}</strong>{item.testimonial && <p className="mt-1 text-sm italic text-kaffix-ink/70">"{item.testimonial}"</p>}<p className="mt-1 text-[11px] text-kaffix-ink/50">{lang === "ar" ? `زيارات: ${item.results?.visits ?? 0} · واتساب: ${item.results?.whatsappClicks ?? 0} · QR: ${item.results?.qrScans ?? 0}` : `Visits: ${item.results?.visits ?? 0} · WhatsApp: ${item.results?.whatsappClicks ?? 0} · QR: ${item.results?.qrScans ?? 0}`}</p></div><div className="flex shrink-0 items-center gap-1.5"><button onClick={() => togglePublished(item)} className={`rounded-lg border px-2 py-1 text-xs font-bold ${item.is_published ? "border-kaffix-line text-kaffix-ink" : "border-kaffix-brass/40 bg-kaffix-brass/15 text-kaffix-ink"}`}>{item.is_published ? (lang === "ar" ? "إلغاء النشر" : "Unpublish") : (lang === "ar" ? "نشر" : "Publish")}</button><button onClick={() => deleteCaseStudy(item)} aria-label={lang === "ar" ? "حذف" : "Delete"} className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /></button></div></div>)}</div>}
      </section>

      <section className="rounded-2xl border border-kaffix-brass/30 bg-kaffix-brass/10 p-4"><div className="flex items-start gap-3"><QrCode className="mt-0.5 h-5 w-5 text-kaffix-ink" /><div className="min-w-0 flex-1"><h4 className="font-black text-kaffix-ink">{lang === "ar" ? "رمز QR قابل للتتبع" : "Trackable table QR code"}</h4><p className="mt-1 break-all text-xs text-kaffix-ink/65" dir="ltr">{qrUrl}</p></div><button onClick={() => copy(qrUrl, lang === "ar" ? "رابط QR" : "QR link")} className="rounded-lg bg-kaffix-ink px-2 py-1.5 text-xs font-bold text-kaffix-cream"><Copy className="h-3.5 w-3.5" /></button></div></section>
    </div>
  );
}

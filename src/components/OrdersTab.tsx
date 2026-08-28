import { useEffect, useState } from "react";
import { Clock, MapPin, RefreshCw, CheckCircle2, Package, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useApp } from "../context/AppContext";

type OrderItem = { name: string; quantity: number; price: number };
type OrderRow = {
  id: string;
  order_code: string;
  items: OrderItem[];
  total: number;
  currency: string;
  customer_name: string | null;
  fulfillment: "pickup" | "delivery";
  preferred_time: string | null;
  notes: string | null;
  status: "new" | "completed";
  created_at: string;
};

function formatOrderTimestamp(iso: string, lang: string): string {
  const date = new Date(iso);
  const now = new Date();
  const time = date.toLocaleTimeString(lang === "ar" ? "ar" : "en", { hour: "2-digit", minute: "2-digit" });
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) return time;
  const day = date.toLocaleDateString(lang === "ar" ? "ar" : "en", { month: "short", day: "numeric" });
  return `${day} · ${time}`;
}

export default function OrdersTab() {
  const { lang, showToast } = useApp();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"new" | "completed" | "all">("new");

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (!error && data) setOrders(data as OrderRow[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const channel = supabase
      .channel("orders-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, load)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const markCompleted = async (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: "completed" } : o)));
    const { error } = await supabase.from("orders").update({ status: "completed" }).eq("id", id);
    if (error) {
      showToast(lang === "ar" ? "تعذر تحديث الطلب" : "Couldn't update the order");
      load();
    }
  };

  const deleteOrder = async (id: string) => {
    const confirmed = window.confirm(
      lang === "ar" ? "حذف هذا الطلب نهائيًا؟" : "Delete this order permanently?"
    );
    if (!confirmed) return;
    const prev = orders;
    setOrders((p) => p.filter((o) => o.id !== id));
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) {
      showToast(lang === "ar" ? "تعذر حذف الطلب" : "Couldn't delete the order");
      setOrders(prev);
    }
  };

  const visible = orders.filter((o) => (filter === "all" ? true : o.status === filter));

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 bg-kaffix-green text-kaffix-cream border-b border-kaffix-brass/15 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black">{lang === "ar" ? "الطلبات" : "Orders"}</h3>
          <p className="text-xs opacity-80">
            {lang === "ar" ? "الطلبات الواردة من الموقع" : "Orders coming in from the site"}
          </p>
        </div>
        <button onClick={load} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors" aria-label="refresh">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="p-3 flex gap-2 border-b border-kaffix-line">
        {(["new", "completed", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              filter === f ? "bg-kaffix-ink text-kaffix-cream" : "bg-kaffix-ink/5 text-kaffix-ink/60"
            }`}
          >
            {f === "new"
              ? lang === "ar" ? "جديدة" : "New"
              : f === "completed"
              ? lang === "ar" ? "منتهية" : "Completed"
              : lang === "ar" ? "الكل" : "All"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-kaffix-ink/40">
            <Package className="w-16 h-16 mb-3 opacity-30" />
            <p className="font-black">{lang === "ar" ? "لا توجد طلبات" : "No orders here"}</p>
          </div>
        ) : (
          visible.map((order) => (
            <div key={order.id} className="rounded-2xl border border-kaffix-line bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="inline-block rounded-lg bg-kaffix-brass/15 text-kaffix-ink px-2 py-0.5 text-xs font-black tracking-wide">
                    #{order.order_code}
                  </span>
                  {order.customer_name && (
                    <span className="ms-2 text-sm font-bold text-kaffix-ink">{order.customer_name}</span>
                  )}
                </div>
                <span className="text-[11px] text-kaffix-ink/45 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatOrderTimestamp(order.created_at, lang)}
                </span>
              </div>

              <div className="text-sm text-kaffix-ink/80 space-y-0.5 mb-2">
                {order.items.map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{it.name} × {it.quantity}</span>
                    <span dir="ltr">{it.price * it.quantity} {order.currency}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-1 text-xs text-kaffix-ink/60 mb-1">
                <MapPin className="w-3 h-3" />
                {order.fulfillment === "pickup" ? (lang === "ar" ? "استلام" : "Pickup") : (lang === "ar" ? "توصيل" : "Delivery")}
                {order.preferred_time && ` · ${order.preferred_time}`}
              </div>
              {order.notes && <p className="text-xs text-kaffix-ink/60 italic mb-2">"{order.notes}"</p>}

              <div className="flex items-center justify-between pt-2 border-t border-kaffix-line/70 mt-2">
                <span className="font-black text-kaffix-ink" dir="ltr">{order.total} {order.currency}</span>
                <div className="flex items-center gap-2">
                  {order.status === "new" ? (
                    <button
                      onClick={() => markCompleted(order.id)}
                      className="flex items-center gap-1 text-xs font-bold text-green-700 bg-green-100 hover:bg-green-200 px-3 py-1.5 rounded-xl transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === "ar" ? "تم التسليم" : "Mark done"}
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-bold text-kaffix-ink/40">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === "ar" ? "منتهي" : "Done"}
                    </span>
                  )}
                  <button
                    onClick={() => deleteOrder(order.id)}
                    aria-label={lang === "ar" ? "حذف الطلب" : "Delete order"}
                    className="flex items-center justify-center text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 p-1.5 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

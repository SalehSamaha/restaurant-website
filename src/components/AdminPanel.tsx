import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { supabase } from "../lib/supabase";
import { uploadMenuPhoto } from "../lib/uploadImage";
import {
  X,
  Crown,
  Utensils,
  Users,
  Plus,
  FolderPlus,
  Edit,
  Trash2,
  ChevronUp,
  ChevronDown,
  TrendingUp,
  Package,
  Star,
  Save,
  X as XIcon,
  QrCode,
  Download,
  Sparkles,
  Search,
  ClipboardList,
  Percent,
} from "lucide-react";
import GrowthCenter from "./GrowthCenter";
import OrdersTab from "./OrdersTab";

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  useEscapeKey(onClose);
  const {
    t,
    lang,
    isOwner,
    session,
    menuData,
    setMenuData,
    dailySpecials,
    updateDailySpecials,
    users,
    reviews,
    showToast,
    changeUserRole,
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>("menu");
  const [loginActivity, setLoginActivity] = useState<{ date: string; count: number }[]>([]);

  useEffect(() => {
    const fetchActivity = async () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth(); // 0-indexed
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const monthStart = new Date(year, month, 1);

      const { data, error } = await supabase
        .from("login_events")
        .select("created_at")
        .gte("created_at", monthStart.toISOString());
      if (error || !data) return;

      const counts: Record<string, number> = {};
      for (let i = 1; i <= daysInMonth; i++) {
        const d = new Date(year, month, i);
        counts[d.toISOString().slice(0, 10)] = 0;
      }
      data.forEach((row: { created_at: string }) => {
        const day = row.created_at.slice(0, 10);
        if (day in counts) counts[day]++;
      });
      setLoginActivity(Object.entries(counts).map(([date, count]) => ({ date, count })));
    };
    fetchActivity();
  }, []);

  const [editingItem, setEditingItem] = useState<{ catIdx: number; itemIdx: number } | null>(null);
  const [editingCat, setEditingCat] = useState<number | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCat, setShowAddCat] = useState(false);

  // Add Item Form
  const [newItemNameAr, setNewItemNameAr] = useState("");
  const [newItemNameEn, setNewItemNameEn] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemEmoji, setNewItemEmoji] = useState("");
  const [newItemImageUrl, setNewItemImageUrl] = useState("");
  const [uploadingNewItem, setUploadingNewItem] = useState(false);
  const [uploadingEditItem, setUploadingEditItem] = useState(false);
  const [catDraft, setCatDraft] = useState<{ nameAr: string; nameEn: string }>({ nameAr: "", nameEn: "" });
  const [itemDraft, setItemDraft] = useState<{ nameAr: string; nameEn: string; price: string; emoji: string; imageUrl: string }>({ nameAr: "", nameEn: "", price: "", emoji: "", imageUrl: "" });
  const [newItemCat, setNewItemCat] = useState(0);

  // Add Category Form
  const [newCatNameAr, setNewCatNameAr] = useState("");
  const [newCatNameEn, setNewCatNameEn] = useState("");

  const canAccessAdmin = isOwner || (session?.isAdmin ?? false);
  if (!canAccessAdmin) return null;

  const currency = t("currency");

  const getRoleLabel = (role?: string) => {
    if (role === "owner") return lang === "ar" ? "مالك" : "Owner";
    if (role === "admin") return t("adminRole");
    return t("member");
  };

  const getRoleBadgeClass = (role?: string) => {
    if (role === "owner") return "bg-purple-100 text-purple-800 border border-purple-400";
    if (role === "admin") return "bg-amber-100 text-amber-800 border border-amber-400";
    return "bg-blue-100 text-blue-800 border border-blue-300";
  };

 const handleAddItem = async () => {
    if (!newItemNameAr || !newItemNameEn || !newItemPrice) {
      showToast(t("fillAllFields"), "error");
      return;
    }
    const categoryId = menuData[newItemCat].id;
    const { error } = await supabase.from("menu_items").insert({
      category_id: categoryId,
      name_ar: newItemNameAr,
      name_en: newItemNameEn,
      price: parseFloat(newItemPrice),
      emoji: newItemEmoji || "☕",
      image_url: newItemImageUrl || null,
      display_order: menuData[newItemCat].items.length,
    });
    if (error) {
      showToast("Failed to add item: " + error.message, "error");
      return;
    }
    showToast(lang === "ar" ? "✅ تم إضافة العنصر" : "✅ Item added");
    setShowAddItem(false);
    setNewItemNameAr("");
    setNewItemNameEn("");
    setNewItemPrice("");
    setNewItemEmoji("");
    setNewItemImageUrl("");
  };

  const handleAddCategory = async () => {
    if (!newCatNameAr || !newCatNameEn) {
      showToast(t("fillAllFields"), "error");
      return;
    }
    const { error } = await supabase.from("categories").insert({
      name_ar: newCatNameAr,
      name_en: newCatNameEn,
      display_order: menuData.length,
    });
    if (error) {
      showToast("Failed to add category: " + error.message, "error");
      return;
    }
    showToast(lang === "ar" ? "✅ تم إضافة الفئة" : "✅ Category added");
    setShowAddCat(false);
    setNewCatNameAr("");
    setNewCatNameEn("");
  };

  const handleDeleteItem = async (catIdx: number, itemIdx: number) => {
    if (!confirm(t("confirmDelete"))) return;
    const itemId = menuData[catIdx].items[itemIdx].id;
    const { error } = await supabase.from("menu_items").delete().eq("id", itemId);
    if (error) {
      showToast("Failed to delete: " + error.message, "error");
      return;
    }
    showToast(lang === "ar" ? "🗑️ تم الحذف" : "🗑️ Deleted");
  };

  const handleDeleteCategory = async (catIdx: number) => {
    if (!confirm(t("confirmDelete"))) return;
    const catId = menuData[catIdx].id;
    const { error } = await supabase.from("categories").delete().eq("id", catId);
    if (error) {
      showToast("Failed to delete: " + error.message, "error");
      return;
    }
    showToast(lang === "ar" ? "🗑️ تم الحذف" : "🗑️ Deleted");
  };

  const handleSaveEditItem = async (catIdx: number, itemIdx: number) => {
  const itemId = menuData[catIdx].items[itemIdx].id;
  const { error } = await supabase
    .from("menu_items")
    .update({
      name_ar: itemDraft.nameAr,
      name_en: itemDraft.nameEn,
      price: parseFloat(itemDraft.price) || 0,
      emoji: itemDraft.emoji || "☕",
      image_url: itemDraft.imageUrl || null,
    })
    .eq("id", itemId);
  if (error) {
    showToast("Failed to save: " + error.message, "error");
    return;
  }
  setEditingItem(null);
  showToast(lang === "ar" ? "✅ تم الحفظ" : "✅ Saved");
};

  const toggleItemAvailability = async (itemId: string, nextAvailable: boolean) => {
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: nextAvailable })
      .eq("id", itemId);
    if (error) {
      showToast("Failed to update availability: " + error.message, "error");
      return;
    }
    // If this item was marked sold out and it's currently featured as a
    // special, pull it out automatically — a sold-out item shouldn't stay
    // advertised as today's special.
    if (!nextAvailable && dailySpecials.items.some((s) => s.itemId === itemId)) {
      await updateDailySpecials(
        dailySpecials.enabled,
        dailySpecials.items.filter((s) => s.itemId !== itemId)
      );
      showToast(
        lang === "ar"
          ? "🚫 نفد المخزون — تمت إزالته من عروض اليوم"
          : "🚫 Marked sold out — removed from Today's Specials"
      );
      return;
    }
    showToast(
      nextAvailable
        ? lang === "ar" ? "✅ متاح الآن" : "✅ Back in stock"
        : lang === "ar" ? "🚫 نفد المخزون" : "🚫 Marked sold out"
    );
  };

  const setItemDiscount = async (itemId: string, currentPercent: number | null | undefined) => {
    const promptText =
      lang === "ar"
        ? "أدخل نسبة الخصم (مثال: 20)، أو اتركه فارغًا لإلغاء الخصم"
        : "Enter discount percent (e.g. 20), or leave blank to remove the discount";
    const input = window.prompt(promptText, currentPercent ? String(currentPercent) : "");
    if (input === null) return; // cancelled
    const trimmed = input.trim();
    const percent = trimmed === "" ? null : Number(trimmed);
    if (percent !== null && (Number.isNaN(percent) || percent <= 0 || percent >= 100)) {
      showToast(lang === "ar" ? "نسبة غير صالحة (1-99)" : "Invalid percent (1-99)", "error");
      return;
    }
    const { error } = await supabase
      .from("menu_items")
      .update({ discount_percent: percent })
      .eq("id", itemId);
    if (error) {
      showToast("Failed to update discount: " + error.message, "error");
      return;
    }
    showToast(
      percent
        ? lang === "ar" ? `✅ خصم ${percent}% مفعّل` : `✅ ${percent}% discount applied`
        : lang === "ar" ? "✅ تم إلغاء الخصم" : "✅ Discount removed"
    );
  };

  const setCategoryDiscount = async (catIdx: number) => {
    const cat = menuData[catIdx];
    if (!cat || cat.items.length === 0) return;
    const promptText =
      lang === "ar"
        ? `أدخل نسبة الخصم لكل عناصر "${cat.nameAr}" (مثال: 20)، أو اتركه فارغًا لإلغاء الخصم عن الفئة كاملة`
        : `Enter discount percent for every item in "${cat.nameEn}" (e.g. 20), or leave blank to remove the whole category's discount`;
    const input = window.prompt(promptText, "");
    if (input === null) return;
    const trimmed = input.trim();
    const percent = trimmed === "" ? null : Number(trimmed);
    if (percent !== null && (Number.isNaN(percent) || percent <= 0 || percent >= 100)) {
      showToast(lang === "ar" ? "نسبة غير صالحة (1-99)" : "Invalid percent (1-99)", "error");
      return;
    }
    const ids = cat.items.map((i) => i.id);
    const { error } = await supabase
      .from("menu_items")
      .update({ discount_percent: percent })
      .in("id", ids);
    if (error) {
      showToast("Failed to update category discount: " + error.message, "error");
      return;
    }
    showToast(
      percent
        ? lang === "ar" ? `✅ خصم ${percent}% على الفئة بالكامل` : `✅ ${percent}% discount applied to the whole category`
        : lang === "ar" ? "✅ تم إلغاء الخصم عن الفئة" : "✅ Category discount removed"
    );
  };

  // menuData from context only updates on the next render. If you click an
  // arrow multiple times fast, a second click can fire before that render
  // happens and would otherwise still see the old (pre-first-click) order.
  // menuDataRef is updated synchronously the instant we compute a new order,
  // so every click — no matter how fast — reads the true latest state.
  const menuDataRef = useRef(menuData);
  useEffect(() => {
    menuDataRef.current = menuData;
  }, [menuData]);

  const moveCategory = async (idx: number, dir: "up" | "down") => {
    const updated = [...menuDataRef.current];
    const target = dir === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= updated.length) return;
    [updated[idx], updated[target]] = [updated[target], updated[idx]];
    menuDataRef.current = updated;
    setMenuData(updated);

    // Persist the new category order so it survives a refresh.
    const results = await Promise.all(
      updated.map((cat, i) =>
        supabase.from("categories").update({ display_order: i }).eq("id", cat.id)
      )
    );
    if (results.some((r) => r.error)) {
      showToast(
        lang === "ar"
          ? "⚠️ فشل حفظ الترتيب — قد يعود كما كان بعد التحديث"
          : "⚠️ Failed to save new order — it may revert on refresh",
        "error"
      );
    }
  };

  const moveItem = async (catIdx: number, itemIdx: number, dir: "up" | "down") => {
    const updated = [...menuDataRef.current];
    const items = [...updated[catIdx].items];
    const target = dir === "up" ? itemIdx - 1 : itemIdx + 1;
    if (target < 0 || target >= items.length) return;
    [items[itemIdx], items[target]] = [items[target], items[itemIdx]];
    updated[catIdx] = { ...updated[catIdx], items };
    menuDataRef.current = updated;
    setMenuData(updated);

    // Persist the new item order within this category so it survives a refresh.
    const results = await Promise.all(
      items.map((item, i) =>
        supabase.from("menu_items").update({ display_order: i }).eq("id", item.id)
      )
    );
    if (results.some((r) => r.error)) {
      showToast(
        lang === "ar"
          ? "⚠️ فشل حفظ الترتيب — قد يعود كما كان بعد التحديث"
          : "⚠️ Failed to save new order — it may revert on refresh",
        "error"
      );
    }
  };

  // Statistics
  const totalItems = menuData.reduce((sum, c) => sum + c.items.length, 0);
  const allMenuItemsFlat = menuData.flatMap((c) => c.items);
  const [collapsedCats, setCollapsedCats] = useState<Set<number>>(new Set());
  const [specialsSearch, setSpecialsSearch] = useState("");
  const toggleCatCollapsed = (catIdx: number) => {
    setCollapsedCats((prev) => {
      const next = new Set(prev);
      if (next.has(catIdx)) next.delete(catIdx);
      else next.add(catIdx);
      return next;
    });
  };
  const avgPrice =
    menuData.flatMap((c) => c.items).reduce((sum, i) => sum + i.price, 0) / Math.max(totalItems, 1);
  const popularCount = menuData.flatMap((c) => c.items).filter((i) => i.isPopular).length;
  const newCount = menuData.flatMap((c) => c.items).filter((i) => i.isNew).length;

  const tabs = [
    { id: "menu", icon: Utensils, label: t("editMenu") },
    { id: "orders", icon: ClipboardList, label: lang === "ar" ? "الطلبات" : "Orders" },
    ...(isOwner ? [{ id: "users", icon: Users, label: t("editUsers") }] : []),
    { id: "qr", icon: QrCode, label: lang === "ar" ? "رمز QR" : "QR Code" },
    ...(isOwner ? [{ id: "growth", icon: TrendingUp, label: lang === "ar" ? "النمو" : "Growth" }] : []),
    { id: "stats", icon: TrendingUp, label: t("statistics") },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[150] p-2 sm:p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-panel-title"
        className="bg-kaffix-cream text-kaffix-ink rounded-3xl w-full max-w-7xl h-[92vh] flex flex-col md:flex-row shadow-2xl overflow-hidden"
      >
        {/* Sidebar */}
        <div className="w-full md:w-72 bg-kaffix-dark-green text-kaffix-cream flex flex-col flex-shrink-0 border-b md:border-b-0 md:border-e border-kaffix-brass/15">
          <div className="p-5 bg-kaffix-darker-green flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-kaffix-brass" />
              <div>
                <h2 id="admin-panel-title" className="text-lg font-black">{t("adminPanel")}</h2>
                <p className="text-[10px] text-kaffix-brass font-bold eyebrow-luxe">Kaffix Management</p>
              </div>
            </div>
            <button onClick={onClose} aria-label={t("close")} className="md:hidden hover:text-kaffix-brass transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-3 space-y-2 flex-1 overflow-y-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-sm transition-all ${
                  activeTab === tab.id
                    ? "bg-kaffix-cream text-kaffix-ink shadow-lg border-s-4 border-kaffix-brass"
                    : "bg-kaffix-green/40 text-kaffix-cream hover:bg-kaffix-green/60"
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-3 border-t border-kaffix-brass/15 hidden md:block">
            <button
              onClick={onClose}
              className="w-full bg-kaffix-cream/10 hover:bg-kaffix-cream/20 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 text-sm transition-colors"
            >
              <X className="w-4 h-4" />
              {t("close")}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {activeTab === "menu" && (
            <>
              <div className="p-4 bg-kaffix-green text-kaffix-cream flex flex-wrap items-center justify-between gap-3 border-b border-kaffix-brass/15">
                <div>
                  <h3 className="text-xl font-black">{t("editMenu")}</h3>
                  <p className="text-xs opacity-80">
                    {menuData.length} {t("totalCategories")} • {totalItems} {t("totalItems")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setShowAddItem(true)}
                    className="bg-kaffix-brass hover:bg-kaffix-brass/85 px-3 py-2 rounded-xl font-bold text-kaffix-ink text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t("addItem")}
                  </button>
                  <button
                    onClick={() => setShowAddCat(true)}
                    className="bg-kaffix-ink hover:bg-kaffix-ink/85 px-3 py-2 rounded-xl font-bold text-kaffix-cream text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    {t("addCategory")}
                  </button>
                  <button onClick={onClose} aria-label={t("close")} className="md:hidden hover:text-kaffix-brass transition-colors">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="bg-white rounded-2xl shadow-luxe border border-kaffix-line p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-kaffix-brass" />
                      <h4 className="font-black text-kaffix-ink text-sm">
                        {lang === "ar" ? "عروض اليوم" : "Today's Specials"}
                      </h4>
                    </div>
                    <button
                      onClick={() => updateDailySpecials(!dailySpecials.enabled, dailySpecials.items)}
                      className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
                        dailySpecials.enabled ? "bg-kaffix-brass" : "bg-kaffix-ink/15"
                      }`}
                      title={dailySpecials.enabled ? "On — visible on the site" : "Off — hidden on the site"}
                    >
                      <span
                        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                          dailySpecials.enabled ? "left-5" : "left-0.5"
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-kaffix-ink/50 mb-3">
                    {lang === "ar"
                      ? "اختر حتى 3 عناصر وحدد سعر العرض الخاص بكل منها. السعر الأصلي والصورة يتحدثان تلقائيًا من القائمة."
                      : "Pick up to 3 items and set a special price for each. Original price and photo stay in sync automatically from the menu."}
                  </p>

                  {dailySpecials.items.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {dailySpecials.items.map((special) => {
                        const item = allMenuItemsFlat.find((i) => i.id === special.itemId);
                        if (!item) return null;
                        const notCheaper = special.specialPrice >= item.price;
                        return (
                          <div
                            key={special.itemId}
                            className="flex items-center gap-2 bg-kaffix-ink/5 rounded-xl p-2.5"
                          >
                            <span className="flex-1 text-xs font-bold text-kaffix-ink truncate">
                              {lang === "ar" ? item.nameAr : item.nameEn}
                            </span>
                            <span className="text-[10px] text-kaffix-ink/40 line-through" dir="ltr">
                              {item.price}
                            </span>
                            <input
                              type="number"
                              defaultValue={special.specialPrice}
                              onBlur={(e) => {
                                const val = parseFloat(e.target.value);
                                if (!isNaN(val) && val > 0) {
                                  updateDailySpecials(
                                    dailySpecials.enabled,
                                    dailySpecials.items.map((s) =>
                                      s.itemId === special.itemId ? { ...s, specialPrice: val } : s
                                    )
                                  );
                                }
                              }}
                              className="w-16 px-2 py-1 rounded-lg border border-kaffix-line text-xs font-bold text-kaffix-ink text-center outline-none focus:border-kaffix-brass"
                            />
                            <span className="text-[10px] text-kaffix-ink/40">{t("currency")}</span>
                            <button
                              onClick={() =>
                                updateDailySpecials(
                                  dailySpecials.enabled,
                                  dailySpecials.items.filter((s) => s.itemId !== special.itemId)
                                )
                              }
                              className="text-kaffix-maroon hover:text-kaffix-maroon/70 transition-colors"
                              aria-label={lang === "ar" ? "إزالة من العروض" : "Remove from specials"}
                            >
                              <XIcon className="w-3.5 h-3.5" />
                            </button>
                            {notCheaper && (
                              <span className="w-full text-[10px] text-kaffix-maroon font-bold basis-full">
                                {lang === "ar"
                                  ? "السعر ليس أرخص من السعر الأصلي"
                                  : "Not actually cheaper than the menu price"}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {allMenuItemsFlat.length > 0 && (
                    <div className="relative mb-2.5">
                      <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-3.5 h-3.5 text-kaffix-ink/35" />
                      <input
                        type="text"
                        value={specialsSearch}
                        onChange={(e) => setSpecialsSearch(e.target.value)}
                        placeholder={lang === "ar" ? "ابحث عن عنصر..." : "Search items..."}
                        className="w-full ps-9 pe-3 py-2 rounded-full bg-white border border-kaffix-line focus:border-kaffix-brass outline-none text-xs font-bold text-kaffix-ink placeholder-kaffix-ink/35 transition-colors"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {allMenuItemsFlat
                      .filter((item) => !dailySpecials.items.some((s) => s.itemId === item.id))
                      .filter((item) => {
                        if (!specialsSearch.trim()) return true;
                        const q = specialsSearch.toLowerCase();
                        return item.nameAr.toLowerCase().includes(q) || item.nameEn.toLowerCase().includes(q);
                      })
                      .map((item) => {
                        const atLimit = dailySpecials.items.length >= 3;
                        const soldOut = item.isAvailable === false;
                        const disabled = atLimit || soldOut;
                        return (
                          <button
                            key={item.id}
                            disabled={disabled}
                            title={soldOut ? (lang === "ar" ? "غير متاح — نفد المخزون" : "Unavailable — sold out") : undefined}
                            onClick={() =>
                              !disabled &&
                              updateDailySpecials(dailySpecials.enabled, [
                                ...dailySpecials.items,
                                { itemId: item.id, specialPrice: item.price },
                              ])
                            }
                            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                              disabled
                                ? "bg-kaffix-ink/5 text-kaffix-ink/30 border-kaffix-line cursor-not-allowed"
                                : "bg-white text-kaffix-ink border-kaffix-line hover:border-kaffix-brass"
                            }`}
                          >
                            + {lang === "ar" ? item.nameAr : item.nameEn}
                            {soldOut && (
                              <span className="ms-1 text-[9px]">
                                ({lang === "ar" ? "نفد" : "sold out"})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    {allMenuItemsFlat.length === 0 && (
                      <p className="text-xs text-kaffix-ink/40">
                        {lang === "ar" ? "أضف عناصر إلى القائمة أولاً" : "Add menu items first"}
                      </p>
                    )}
                  </div>

                  {dailySpecials.items.length >= 3 && (
                    <p className="text-[11px] text-kaffix-brass font-bold mt-2">
                      {lang === "ar" ? "الحد الأقصى 3 عناصر" : "Maximum of 3 selected"}
                    </p>
                  )}
                </div>

                {menuData.map((cat, catIdx) => (
                  <div
                    key={catIdx}
                    className="bg-white rounded-2xl shadow-md border border-kaffix-line overflow-hidden"
                  >
                    <div className="bg-kaffix-dark-green text-kaffix-cream p-3 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleCatCollapsed(catIdx)}
                          className="w-6 h-6 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center flex-shrink-0 transition-colors"
                          title={collapsedCats.has(catIdx) ? "Show items" : "Hide items"}
                          aria-label={collapsedCats.has(catIdx) ? "Show items" : "Hide items"}
                          aria-expanded={!collapsedCats.has(catIdx)}
                        >
                          {collapsedCats.has(catIdx) ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronUp className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {editingCat === catIdx ? (
                          <>
                            <input
  value={catDraft.nameAr}
  onChange={(e) => setCatDraft({ ...catDraft, nameAr: e.target.value })}
  className="px-2 py-1 rounded bg-white text-kaffix-ink text-sm"
  placeholder="Arabic"
/>
<input
  value={catDraft.nameEn}
  onChange={(e) => setCatDraft({ ...catDraft, nameEn: e.target.value })}
  className="px-2 py-1 rounded bg-white text-kaffix-ink text-sm"
  placeholder="English"
/>
                          </>
                        ) : (
                          <>
                            <span className="font-black">{lang === "ar" ? cat.nameAr : cat.nameEn}</span>
                            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                              {cat.items.length}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex gap-1 text-xs flex-wrap">
                        {editingCat === catIdx ? (
                          <>
                            <button
                              onClick={async () => {
  const { error } = await supabase
    .from("categories")
    .update({ name_ar: catDraft.nameAr, name_en: catDraft.nameEn })
    .eq("id", cat.id);
  if (error) {
    showToast("Failed to save: " + error.message, "error");
    return;
  }
  setEditingCat(null);
  showToast(lang === "ar" ? "✅ تم الحفظ" : "✅ Saved");
}}
                              className="bg-green-600 hover:bg-green-700 px-2 py-1.5 rounded-lg flex items-center gap-1"
                            >
                              <Save className="w-3 h-3" /> Save
                            </button>
                            <button
                              onClick={() => setEditingCat(null)}
                              aria-label={t("cancelBtn")}
                              className="bg-kaffix-ink hover:bg-kaffix-ink/85 px-2 py-1.5 rounded-lg"
                            >
                              <XIcon className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => moveCategory(catIdx, "up")}
                              disabled={catIdx === 0}
                              aria-label={t("moveUp")}
                              className="bg-white/15 hover:bg-white/25 p-1.5 rounded-lg disabled:opacity-30"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => moveCategory(catIdx, "down")}
                              disabled={catIdx === menuData.length - 1}
                              aria-label={t("moveDown")}
                              className="bg-white/15 hover:bg-white/25 p-1.5 rounded-lg disabled:opacity-30"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => {
                                  setEditingCat(catIdx);
                                 setCatDraft({ nameAr: cat.nameAr, nameEn: cat.nameEn });
                                  }}
                              className="bg-blue-600 hover:bg-blue-700 px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3" /> {t("edit")}
                            </button>
                            <button
                              onClick={() => setCategoryDiscount(catIdx)}
                              className="bg-kaffix-maroon/80 hover:bg-kaffix-maroon px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                            >
                              <Percent className="w-3 h-3" /> {lang === "ar" ? "خصم الفئة" : "Discount"}
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(catIdx)}
                              className="bg-red-600 hover:bg-red-700 px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" /> {t("delete")}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {!collapsedCats.has(catIdx) && (
                      <div className="divide-y divide-kaffix-line">
                        {cat.items.length === 0 ? (
                          <p className="p-4 text-center text-kaffix-ink/40 text-sm font-bold">
                            No items in this category
                          </p>
                        ) : (
                          cat.items.map((item, itemIdx) => (
                          <div
                            key={item.id}
                            className="p-3 flex flex-col sm:flex-row justify-between sm:items-center gap-2 hover:bg-kaffix-cream/40"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <span className="text-xl">{item.emoji || "☕"}</span>
                              {editingItem?.catIdx === catIdx &&
                              editingItem?.itemIdx === itemIdx ? (
                                <div className="flex flex-1 flex-col sm:flex-row gap-1">
  <input
    value={itemDraft.nameAr}
    onChange={(e) => setItemDraft({ ...itemDraft, nameAr: e.target.value })}
    className="flex-1 px-2 py-1 rounded border border-kaffix-line text-sm"
  />
  <input
    value={itemDraft.nameEn}
    onChange={(e) => setItemDraft({ ...itemDraft, nameEn: e.target.value })}
    className="flex-1 px-2 py-1 rounded border border-kaffix-line text-sm"
  />
  <input
    type="number"
    value={itemDraft.price}
    onChange={(e) => setItemDraft({ ...itemDraft, price: e.target.value })}
    className="w-20 px-2 py-1 rounded border border-kaffix-line text-sm"
  />
  <input
    value={itemDraft.emoji}
    onChange={(e) => setItemDraft({ ...itemDraft, emoji: e.target.value })}
    className="w-14 px-2 py-1 rounded border border-kaffix-line text-sm text-center"
    placeholder="🍰"
  />
  <input
    value={itemDraft.imageUrl}
    onChange={(e) => setItemDraft({ ...itemDraft, imageUrl: e.target.value })}
    className="flex-1 min-w-[140px] px-2 py-1 rounded border border-kaffix-line text-sm"
    placeholder="Photo URL (optional)"
  />
  <label className="flex items-center gap-1 px-2 py-1 rounded border border-dashed border-kaffix-brass/40 text-xs text-kaffix-ink cursor-pointer hover:bg-kaffix-ink/5 transition-colors whitespace-nowrap">
    {uploadingEditItem ? "..." : "📁 Upload"}
    <input
      type="file"
      accept="image/*"
      className="hidden"
      disabled={uploadingEditItem}
      onChange={async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingEditItem(true);
        try {
          const url = await uploadMenuPhoto(file);
          setItemDraft((prev) => ({ ...prev, imageUrl: url }));
          showToast(lang === "ar" ? "✅ تم رفع الصورة" : "✅ Photo uploaded");
        } catch (err: any) {
          showToast("Upload failed: " + err.message, "error");
        } finally {
          setUploadingEditItem(false);
        }
      }}
    />
  </label>
</div>
                              ) : (
                                <div className="flex-1 min-w-0">
                                  <div className="font-black text-sm text-kaffix-ink line-clamp-1 flex items-center gap-1.5">
                                    {lang === "ar" ? item.nameAr : item.nameEn}
                                    {item.isAvailable === false && (
                                      <span className="text-[9px] font-black bg-kaffix-maroon text-kaffix-cream px-1.5 py-0.5 rounded-full tracking-wide flex-shrink-0">
                                        {lang === "ar" ? "نفد" : "SOLD OUT"}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-kaffix-brown font-mono" dir="ltr">
                                    {item.discountPercent ? (
                                      <>
                                        <span className="line-through opacity-50">{item.price}</span>{" "}
                                        <span className="font-bold text-kaffix-maroon">
                                          {Math.round(item.price * (1 - item.discountPercent / 100))}
                                        </span>{" "}
                                        {currency}
                                      </>
                                    ) : (
                                      <>{item.price} {currency}</>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex gap-1 items-center flex-wrap">
                              {editingItem?.catIdx === catIdx &&
                              editingItem?.itemIdx === itemIdx ? (
                                <>
                                  <button
                                    onClick={() => handleSaveEditItem(catIdx, itemIdx)}
                                    className="bg-green-600 hover:bg-green-700 text-white px-2 py-1.5 rounded-lg text-xs flex items-center gap-1"
                                  >
                                    <Save className="w-3 h-3" /> Save
                                  </button>
                                  <button
                                    onClick={() => setEditingItem(null)}
                                    aria-label={t("cancelBtn")}
                                    className="bg-kaffix-ink text-kaffix-cream px-2 py-1.5 rounded-lg text-xs"
                                  >
                                    <XIcon className="w-3 h-3" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    aria-label={t("moveUp")}
                                    onClick={() => moveItem(catIdx, itemIdx, "up")}
                                    disabled={itemIdx === 0}
                                    className="text-kaffix-ink/60 hover:bg-kaffix-ink/10 p-1.5 rounded-lg disabled:opacity-30"
                                  >
                                    <ChevronUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    aria-label={t("moveDown")}
                                    onClick={() => moveItem(catIdx, itemIdx, "down")}
                                    disabled={itemIdx === cat.items.length - 1}
                                    className="text-kaffix-ink/60 hover:bg-kaffix-ink/10 p-1.5 rounded-lg disabled:opacity-30"
                                  >
                                    <ChevronDown className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => {
  setEditingItem({ catIdx, itemIdx });
  setItemDraft({
    nameAr: item.nameAr,
    nameEn: item.nameEn,
    price: String(item.price),
    emoji: item.emoji || "☕",
    imageUrl: item.imageUrl || "",
  });
}}
                                    className="bg-kaffix-ink/5 hover:bg-kaffix-ink/10 text-kaffix-ink px-2 py-1.5 rounded-lg text-xs flex items-center gap-1"
                                  >
                                    <Edit className="w-3 h-3" /> {t("edit")}
                                  </button>
                                  <button
                                    onClick={() => setItemDiscount(item.id, item.discountPercent)}
                                    className={`px-2 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors ${
                                      item.discountPercent
                                        ? "bg-kaffix-maroon text-kaffix-cream hover:bg-kaffix-maroon/85"
                                        : "bg-kaffix-ink/5 hover:bg-kaffix-ink/10 text-kaffix-ink"
                                    }`}
                                  >
                                    <Percent className="w-3 h-3" />
                                    {item.discountPercent ? `${item.discountPercent}%` : (lang === "ar" ? "خصم" : "Discount")}
                                  </button>
                                  <button
                                    onClick={() => toggleItemAvailability(item.id, item.isAvailable === false)}
                                    className={`px-2 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors ${
                                      item.isAvailable === false
                                        ? "bg-kaffix-brass/15 hover:bg-kaffix-brass/25 text-kaffix-brass"
                                        : "bg-kaffix-maroon/10 hover:bg-kaffix-maroon/20 text-kaffix-maroon"
                                    }`}
                                  >
                                    {item.isAvailable === false
                                      ? (lang === "ar" ? "✅ متاح" : "✅ In Stock")
                                      : (lang === "ar" ? "🚫 نفد" : "🚫 Sold Out")}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem(catIdx, itemIdx)}
                                    className="bg-red-100 hover:bg-red-200 text-red-700 px-2 py-1.5 rounded-lg text-xs flex items-center gap-1"
                                  >
                                    <Trash2 className="w-3 h-3" /> {t("delete")}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === "users" && (
            <>
              <div className="p-4 bg-kaffix-green text-kaffix-cream flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black">{t("editUsers")}</h3>
                  <p className="text-xs opacity-80">{users.length} users</p>
                </div>
                <button onClick={onClose} aria-label={t("close")} className="md:hidden hover:text-kaffix-brass transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-kaffix-dark-green text-kaffix-cream">
                          <th className="p-3 text-start">#</th>
                          <th className="p-3 text-start">{t("userEmail")}</th>
                          <th className="p-3 text-start">{t("userCreatedAt")}</th>
                          <th className="p-3 text-start">{t("userRole")}</th>
                          <th className="p-3 text-start">{t("edit")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {users.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-kaffix-ink/40 font-bold">
                              No registered users
                            </td>
                          </tr>
                        ) : (
                          users.map((user, idx) => (
                            <tr key={user.email} className="hover:bg-kaffix-cream/40">
                              <td className="p-3 font-mono text-kaffix-ink/50">{idx + 1}</td>
                              <td className="p-3 font-bold text-kaffix-ink">{user.email}</td>
                              <td className="p-3 text-kaffix-ink/50 text-xs">
                                {new Date(user.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
                              </td>
                              <td className="p-3">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-bold text-xs ${getRoleBadgeClass(user.role)}`}
                                >
                                  {user.role === "owner" ? "👑" : user.role === "admin" ? "🛡️" : <Users className="w-3 h-3" />}
                                  {getRoleLabel(user.role)}
                                </span>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-wrap gap-1">
                                  {/* Demote button (visible for admin & owner) */}
                                  {user.role !== "member" && (
                                    <button
                                      onClick={() => {
                                        const newRole = user.role === "owner" ? "admin" : "member";
                                        changeUserRole(user.email, newRole);
                                        showToast(t("roleUpdated"));
                                      }}
                                      className="text-xs font-bold px-2 py-1.5 rounded-lg transition-colors bg-red-100 text-red-700 hover:bg-red-200"
                                    >
                                      {user.role === "owner"
                                        ? (lang === "ar" ? "⬇️ لمدير" : "⬇️ Admin")
                                        : (lang === "ar" ? "⬇️ لعضو" : "⬇️ Member")}
                                    </button>
                                  )}
                                  {/* Promote button (visible for member & admin) */}
                                  {user.role !== "owner" && (
                                    <button
                                      onClick={() => {
                                        const newRole = user.role === "admin" ? "owner" : "admin";
                                        changeUserRole(user.email, newRole);
                                        showToast(t("roleUpdated"));
                                      }}
                                      className={`text-xs font-bold px-2 py-1.5 rounded-lg transition-colors ${
                                        user.role === "admin"
                                          ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                                          : "bg-kaffix-ink text-kaffix-cream hover:bg-kaffix-brass"
                                      }`}
                                    >
                                      {user.role === "admin"
                                        ? (lang === "ar" ? "⬆️ لمالك" : "⬆️ Owner")
                                        : (lang === "ar" ? "⬆️ لمدير" : "⬆️ Admin")}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "growth" && isOwner && <GrowthCenter />}

          {activeTab === "orders" && <OrdersTab />}

          {activeTab === "qr" && (
            <>
              <div className="p-4 bg-kaffix-green text-kaffix-cream border-b border-kaffix-brass/15">
                <h3 className="text-xl font-black">{lang === "ar" ? "رمز QR" : "QR Code"}</h3>
                <p className="text-xs opacity-80">
                  {lang === "ar"
                    ? "امسح الرمز للوصول إلى موقعك مباشرة"
                    : "Scan to open your site directly"}
                </p>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="bg-white rounded-2xl p-6 shadow-luxe border border-kaffix-line max-w-md mx-auto text-center">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=10&data=${encodeURIComponent(
                      `${window.location.origin}?source=qr`
                    )}`}
                    alt="Site QR code"
                    className="w-56 h-56 sm:w-64 sm:h-64 mx-auto rounded-xl ring-1 ring-kaffix-line"
                  />

                  <p className="mt-4 text-sm font-bold text-kaffix-ink break-all" dir="ltr">
                    {`${window.location.origin}?source=qr`}
                  </p>

                  <a
                    href={`https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&margin=10&data=${encodeURIComponent(
                      `${window.location.origin}?source=qr`
                    )}`}
                    download="kaffix-qr-code.png"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 bg-kaffix-ink hover:bg-kaffix-brass text-kaffix-cream px-5 py-2.5 rounded-xl font-bold text-sm transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    {lang === "ar" ? "تحميل الصورة" : "Download PNG"}
                  </a>
                </div>

                <div className="max-w-md mx-auto mt-4 bg-kaffix-brass/10 border border-kaffix-brass/25 rounded-2xl p-4 text-sm text-kaffix-ink/80">
                  <p className="font-bold text-kaffix-ink mb-1">
                    {lang === "ar" ? "كيفية الاستخدام" : "How to use this"}
                  </p>
                  <p>
                    {lang === "ar"
                      ? "حمّل الصورة واطبعها (على حامل، بطاقة، أو ملصق) وضعها على الطاولات. عند مسحها، يفتح موقعك مباشرة على هاتف العميل."
                      : "Download the image and print it — on a stand, tent card, or sticker — and place it on your tables. Scanning it opens your live site directly on the customer's phone."}
                  </p>
                  <p className="mt-2">
                    {lang === "ar"
                      ? "نصيحة: امسحه من هاتفك وأنت على بيانات الجوال (ليس واي فاي) للتأكد أن موقعك متاح للجميع فعلاً."
                      : "Tip: scan it using mobile data (not your home/office WiFi) to confirm the site is genuinely public and not just reachable on your local network."}
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === "stats" && (
            <>
              <div className="p-4 bg-kaffix-green text-kaffix-cream border-b border-kaffix-brass/15">
                <h3 className="text-xl font-black">{t("statistics")}</h3>
                <p className="text-xs opacity-80">Live dashboard overview</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-gradient-to-br from-kaffix-ink to-kaffix-darker-green text-kaffix-cream p-4 rounded-2xl shadow-luxe">
                    <div className="text-xs font-bold text-kaffix-cream/70 mb-1">{t("totalCategories")}</div>
                    <div className="text-3xl font-black text-kaffix-brass">{menuData.length}</div>
                  </div>
                  <div className="bg-gradient-to-br from-kaffix-ink to-kaffix-darker-green text-kaffix-cream p-4 rounded-2xl shadow-luxe">
                    <div className="text-xs font-bold text-kaffix-cream/70 mb-1">{t("totalItems")}</div>
                    <div className="text-3xl font-black text-kaffix-brass">{totalItems}</div>
                  </div>
                  <div className="bg-gradient-to-br from-kaffix-ink to-kaffix-darker-green text-kaffix-cream p-4 rounded-2xl shadow-luxe">
                    <div className="text-xs font-bold text-kaffix-cream/70 mb-1">🔥 {t("popularBadge")}</div>
                    <div className="text-3xl font-black text-kaffix-brass">{popularCount}</div>
                  </div>
                  <div className="bg-gradient-to-br from-kaffix-ink to-kaffix-darker-green text-kaffix-cream p-4 rounded-2xl shadow-luxe">
                    <div className="text-xs font-bold text-kaffix-cream/70 mb-1">{t("newBadge")}</div>
                    <div className="text-3xl font-black text-kaffix-brass">{newCount}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-2xl shadow-luxe border border-kaffix-line">
                    <div className="flex items-center gap-2 text-kaffix-brown text-sm font-bold mb-1">
                      <Package className="w-4 h-4" /> Average Price
                    </div>
                    <div className="text-2xl font-black text-kaffix-ink" dir="ltr">
                      {avgPrice.toFixed(2)} {currency}
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-2xl shadow-luxe border border-kaffix-line">
                    <div className="flex items-center gap-2 text-kaffix-brown text-sm font-bold mb-1">
                      <Users className="w-4 h-4" /> {t("totalUsers")}
                    </div>
                    <div className="text-2xl font-black text-kaffix-ink">{users.length}</div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl shadow-luxe border border-kaffix-line">
                  <div className="flex items-center gap-2 text-kaffix-brown text-sm font-bold mb-3">
                    <TrendingUp className="w-4 h-4" />
                    New Logins — {new Date().toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", { month: "long", year: "numeric" })}
                  </div>
                  {loginActivity.every((d) => d.count === 0) ? (
                    <p className="text-center text-kaffix-ink/40 py-4 text-sm font-bold">
                      No login activity yet
                    </p>
                  ) : (
                    (() => {
                      const W = 700, H = 220;
                      const marginLeft = 30, marginRight = 8, marginTop = 12, marginBottom = 20;
                      const plotW = W - marginLeft - marginRight;
                      const plotH = H - marginTop - marginBottom;
                      const max = Math.max(...loginActivity.map((d) => d.count), 1);
                      const n = loginActivity.length;
                      const pts = loginActivity.map((d, i) => ({
                        ...d,
                        x: marginLeft + (n === 1 ? 0 : (i / (n - 1)) * plotW),
                        y: marginTop + (1 - d.count / max) * plotH,
                      }));
                      const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
                      const areaPath = `${linePath} L${pts[pts.length - 1].x},${marginTop + plotH} L${pts[0].x},${marginTop + plotH} Z`;
                      const yTicks = [0, Math.round(max / 2), max];

                      return (
                        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="loginAreaFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#b5893f" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#b5893f" stopOpacity="0" />
                            </linearGradient>
                          </defs>

                          {yTicks.map((tick) => {
                            const y = marginTop + (1 - tick / max) * plotH;
                            return (
                              <g key={tick}>
                                <line
                                  x1={marginLeft} x2={W - marginRight} y1={y} y2={y}
                                  stroke="#23281c" strokeOpacity="0.08" strokeWidth="1"
                                />
                                <text x={marginLeft - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#23281c" fillOpacity="0.4">
                                  {tick}
                                </text>
                              </g>
                            );
                          })}

                          <path d={areaPath} fill="url(#loginAreaFill)" stroke="none" />
                          <path d={linePath} fill="none" stroke="#b5893f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

                          {pts.map((p, idx) => {
                            const showLabel = idx === 0 || idx === n - 1 || idx % 5 === 0;
                            const dateObj = new Date(p.date);
                            const fullLabel = dateObj.toLocaleDateString(
                              lang === "ar" ? "ar-SA" : "en-US",
                              { month: "short", day: "numeric" }
                            );
                            return (
                              <g key={p.date}>
                                <circle cx={p.x} cy={p.y} r="2.5" fill="#b5893f" stroke="#fff" strokeWidth="1">
                                  <title>{`${fullLabel}: ${p.count} login${p.count === 1 ? "" : "s"}`}</title>
                                </circle>
                                {showLabel && (
                                  <text x={p.x} y={H - 4} textAnchor="middle" fontSize="9" fill="#23281c" fillOpacity="0.4">
                                    {dateObj.getDate()}
                                  </text>
                                )}
                              </g>
                            );
                          })}
                        </svg>
                      );
                    })()
                  )}
                </div>

                <div className="bg-white p-4 rounded-2xl shadow-luxe border border-kaffix-line">
                  <div className="flex items-center gap-2 text-kaffix-brown text-sm font-bold mb-3">
                    <Star className="w-4 h-4" /> Recent Reviews ({reviews.length})
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {reviews.length === 0 ? (
                      <p className="text-center text-kaffix-ink/40 py-4 text-sm font-bold">No reviews yet</p>
                    ) : (
                      reviews
                        .slice()
                        .reverse()
                        .slice(0, 10)
                        .map((r) => {
                          const item = menuData
                            .flatMap((c) => c.items)
                            .find((i) => i.id === r.itemId);
                          return (
                            <div
                              key={r.id}
                              className="bg-kaffix-cream/40 p-2 rounded-xl flex items-start gap-2 text-sm"
                            >
                              <div className="flex text-kaffix-brass">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`w-3 h-3 ${
                                      s <= r.rating ? "fill-current" : "text-kaffix-ink/15"
                                    }`}
                                  />
                                ))}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-xs text-kaffix-ink line-clamp-1">
                                  {item ? (lang === "ar" ? item.nameAr : item.nameEn) : "Unknown"}
                                </div>
                                <div className="text-xs text-kaffix-ink/60 line-clamp-2">{r.comment}</div>
                                <div className="text-[10px] text-kaffix-brown mt-0.5">
                                  {r.userEmail} •{" "}
                                  {new Date(r.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US")}
                                </div>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Add Item Modal */}
      {showAddItem && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[160] p-4"
          onClick={() => setShowAddItem(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-kaffix-cream rounded-3xl p-6 max-w-md w-full text-kaffix-ink shadow-2xl"
          >
            <h3 className="text-xl font-black mb-4">{t("addItemTitle")}</h3>
            <div className="space-y-3">
              <input
                value={newItemNameAr}
                onChange={(e) => setNewItemNameAr(e.target.value)}
                placeholder={t("itemNameAr")}
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              />
              <input
                value={newItemNameEn}
                onChange={(e) => setNewItemNameEn(e.target.value)}
                placeholder={t("itemNameEn")}
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              />
              <input
                type="number"
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                placeholder={t("itemPrice")}
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              />
              <select
                value={newItemCat}
                onChange={(e) => setNewItemCat(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              >
                {menuData.map((c, i) => (
                  <option key={i} value={i}>
                    {lang === "ar" ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </select>
              <input
                value={newItemEmoji}
                onChange={(e) => setNewItemEmoji(e.target.value)}
                placeholder="Emoji (optional, e.g. ☕)"
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              />
              <input
                value={newItemImageUrl}
                onChange={(e) => setNewItemImageUrl(e.target.value)}
                placeholder="Photo URL (optional)"
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              />
              <label className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl border-2 border-dashed border-kaffix-line text-sm text-kaffix-ink cursor-pointer hover:bg-kaffix-ink/5 transition-colors">
                {uploadingNewItem ? "Uploading..." : "📁 Upload photo from your computer"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingNewItem}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingNewItem(true);
                    try {
                      const url = await uploadMenuPhoto(file);
                      setNewItemImageUrl(url);
                      showToast(lang === "ar" ? "✅ تم رفع الصورة" : "✅ Photo uploaded");
                    } catch (err: any) {
                      showToast("Upload failed: " + err.message, "error");
                    } finally {
                      setUploadingNewItem(false);
                    }
                  }}
                />
              </label>
              {newItemImageUrl && (
                <img src={newItemImageUrl} alt="" className="w-16 h-16 rounded-xl object-cover" />
              )}
              <div className="flex gap-2">
                <button
                  onClick={handleAddItem}
                  className="flex-1 bg-kaffix-ink text-kaffix-cream py-2.5 rounded-xl font-bold hover:bg-kaffix-brass transition-colors"
                >
                  {t("addBtn")}
                </button>
                <button
                  onClick={() => setShowAddItem(false)}
                  className="flex-1 bg-kaffix-ink/10 text-kaffix-ink py-2.5 rounded-xl font-bold hover:bg-kaffix-ink/15 transition-colors"
                >
                  {t("cancelBtn")}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Category Modal */}
      {showAddCat && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[160] p-4"
          onClick={() => setShowAddCat(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-kaffix-cream rounded-3xl p-6 max-w-md w-full text-kaffix-ink shadow-2xl"
          >
            <h3 className="text-xl font-black mb-4">{t("addCategoryTitle")}</h3>
            <div className="space-y-3">
              <input
                value={newCatNameAr}
                onChange={(e) => setNewCatNameAr(e.target.value)}
                placeholder={t("categoryNameAr")}
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              />
              <input
                value={newCatNameEn}
                onChange={(e) => setNewCatNameEn(e.target.value)}
                placeholder={t("categoryNameEn")}
                className="w-full px-3 py-2.5 rounded-xl border border-kaffix-line outline-none bg-white text-sm"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAddCategory}
                  className="flex-1 bg-kaffix-ink text-kaffix-cream py-2.5 rounded-xl font-bold hover:bg-kaffix-brass transition-colors"
                >
                  {t("addBtn")}
                </button>
                <button
                  onClick={() => setShowAddCat(false)}
                  className="flex-1 bg-kaffix-ink/10 text-kaffix-ink py-2.5 rounded-xl font-bold hover:bg-kaffix-ink/15 transition-colors"
                >
                  {t("cancelBtn")}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

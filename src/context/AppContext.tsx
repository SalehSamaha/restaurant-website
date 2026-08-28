import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Language, Session, User, MenuCategory, CartItem, Review, MenuItem, DailySpecials } from "../types";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { translations } from "../data/translations";
import { supabase } from "../lib/supabase";
import { effectivePrice } from "../utils/pricing";

interface AppContextType {
  lang: Language;
  toggleLang: () => void;
  t: (key: string) => string;

  darkMode: boolean;
  toggleDarkMode: () => void;

  session: Session | null;
  isLoggedIn: boolean;
  isOwner: boolean;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  signup: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  resetPassword: (newPassword: string) => Promise<{ success: boolean; message: string }>;
  users: User[];
  changeUserRole: (email: string, role: "member" | "admin" | "owner") => Promise<void>;
  getAllSessions: () => Session[];

  menuData: MenuCategory[];
  setMenuData: (data: MenuCategory[]) => void;

  dailySpecials: DailySpecials;
  updateDailySpecials: (enabled: boolean, items: { itemId: string; specialPrice: number }[]) => Promise<void>;

  favorites: string[];
  toggleFavorite: (itemId: string) => boolean;

  cart: CartItem[];
  addToCart: (itemId: string, quantity?: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;

  reviews: Review[];
  addReview: (itemId: string, rating: number, comment: string) => void;
  getItemReviews: (itemId: string) => Review[];
  getItemAverageRating: (itemId: string) => number;

  showToast: (msg: string, type?: "success" | "error" | "info") => void;
  toasts: Array<{ id: string; message: string; type: string }>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useLocalStorage<Language>("kaffix_lang", "ar");
  const [darkMode, setDarkMode] = useLocalStorage<boolean>("kaffix_dark", false);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [onlineSessions, setOnlineSessions] = useState<Session[]>([]);
  const [menuData, setMenuDataState] = useState<MenuCategory[]>([]);
  const [dailySpecials, setDailySpecials] = useState<DailySpecials>({ enabled: false, items: [] });

const fetchReviews = async () => {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });
  if (error || !data) return;
  setReviews(
    data.map((r) => ({
      id: r.id,
      itemId: r.item_id,
      userEmail: r.user_email,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.created_at,
    }))
  );
};

const fetchUsers = async () => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, role, created_at")
    .order("created_at", { ascending: false });
  if (error || !data) return;
  setUsers(
    data.map((p) => ({
      email: p.email,
      password: "",
      createdAt: p.created_at,
      role: (p.role || "member") as "member" | "admin" | "owner",
    }))
  );
};

const fetchMenu = async () => {
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("display_order");
  const { data: items } = await supabase
    .from("menu_items")
    .select("*")
    .order("display_order", { ascending: true });

  if (categories) {
    const built: MenuCategory[] = categories.map((c) => ({
      id: c.id,
      nameAr: c.name_ar,
      nameEn: c.name_en,
      items: (items || [])
        .filter((i) => i.category_id === c.id)
        .map((i) => ({
          id: i.id,
          nameAr: i.name_ar,
          nameEn: i.name_en,
          price: i.price,
          descriptionAr: i.description_ar,
          descriptionEn: i.description_en,
          isNew: i.is_new,
          isPopular: i.is_popular,
          emoji: i.emoji,
          imageUrl: i.image_url,
          isAvailable: i.is_available !== false, // treat missing/null as available
          discountPercent: i.discount_percent ?? null,
        })),
    }));
    setMenuDataState(built);
  }
};

// Fixed row id — this table only ever holds one row (the current specials selection)
const DAILY_SPECIALS_ROW_ID = "00000000-0000-0000-0000-000000000001";

const fetchDailySpecials = async () => {
  const { data, error } = await supabase
    .from("daily_specials")
    .select("*")
    .eq("id", DAILY_SPECIALS_ROW_ID)
    .maybeSingle();
  if (error || !data) return;
  setDailySpecials({
    enabled: data.enabled || false,
    items: Array.isArray(data.items) ? data.items : [],
  });
};

const updateDailySpecials = async (
  enabled: boolean,
  items: { itemId: string; specialPrice: number }[]
) => {
  const { error } = await supabase.from("daily_specials").upsert({
    id: DAILY_SPECIALS_ROW_ID,
    enabled,
    items,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error("daily_specials update failed:", error);
    showToast("Failed to update specials — check permissions", "error");
    return;
  }
  setDailySpecials({ enabled, items });
};

useEffect(() => {
  fetchReviews();

  const channel = supabase
    .channel("reviews-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, fetchReviews)
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, []);

useEffect(() => {
  fetchUsers();

  const channel = supabase
    .channel("profiles-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, fetchUsers)
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, []);

useEffect(() => {
  fetchMenu();

  // A reorder writes several rows in quick succession (one per item in a
  // category). Each write fires its own realtime event; refetching on every
  // single one races against the others and can briefly show a half-applied
  // order (items flicker / seem to vanish) before the last fetch corrects it.
  // Debouncing means: wait until the writes have stopped coming in, then do
  // exactly one fetch of the settled state.
  let menuFetchTimer: ReturnType<typeof setTimeout> | null = null;
  const debouncedFetchMenu = () => {
    if (menuFetchTimer) clearTimeout(menuFetchTimer);
    menuFetchTimer = setTimeout(fetchMenu, 400);
  };

  const channel = supabase
    .channel("menu-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, debouncedFetchMenu)
    .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, debouncedFetchMenu)
    .subscribe();

  return () => {
    if (menuFetchTimer) clearTimeout(menuFetchTimer);
    supabase.removeChannel(channel);
  };
}, []);

useEffect(() => {
  fetchDailySpecials();

  const channel = supabase
    .channel("daily-specials-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "daily_specials" }, fetchDailySpecials)
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, []);

  const [cart, setCart] = useLocalStorage<CartItem[]>("kaffix_cart", []);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: string }>>([]);

  useEffect(() => {
    if (session?.email) {
      const key = `kaffix_favs_${session.email.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
      try {
        const f = JSON.parse(localStorage.getItem(key) || "[]");
        setFavorites(f);
      } catch {
        setFavorites([]);
      }
    } else {
      setFavorites([]);
    }
  }, [session]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("en-mode", lang === "en");
  }, [lang]);

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const toggleLang = () => setLang(lang === "ar" ? "en" : "ar");
  const toggleDarkMode = () => setDarkMode(!darkMode);

  const t = (key: string): string => {
    const dict = translations[lang] as Record<string, string>;
    return dict[key] ?? key;
  };

  const fetchProfile = async (userId: string, email: string): Promise<Session> => {
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single();
    const role = data?.role || "member";
    return { email, isAdmin: role === "admin" || role === "owner", isOwner: role === "owner" };
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) {
        const s = await fetchProfile(data.session.user.id, data.session.user.email!);
        setSession(s);
      }
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, authSession) => {
      if (authSession?.user) {
        const s = await fetchProfile(authSession.user.id, authSession.user.email!);
        setSession(s);
      } else {
        setSession(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setOnlineSessions([]);
      return;
    }

    const channel = supabase.channel("online-users", {
      config: { presence: { key: session.email } },
    });

    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState();
      const list: Session[] = Object.values(state)
        .flat()
        .map((p: any) => ({ email: p.email, isAdmin: p.isAdmin, isOwner: p.isOwner }));
      setOnlineSessions(list);
    });

    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({
          email: session.email,
          isAdmin: session.isAdmin,
          isOwner: session.isOwner,
        });
      }
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

   const login = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { success: false, message: error.message };
  await supabase.from("login_events").insert({ user_email: email });
  return { success: true, message: "loginSuccess" };
};

  const signup = async (email: string, password: string) => {
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) return { success: false, message: error.message };
  // Send a verification email as a courtesy, but don't block login on it —
  // "Confirm email" is turned off in Supabase settings so users can log in right away.
  await supabase.auth.resend({ type: "signup", email }).catch(() => {});
  return { success: true, message: "signupSuccess" };
};

  const logout = async () => {
    await supabase.auth.signOut();
    setCart([]);
  };

  const changeUserRole = async (email: string, role: "member" | "admin" | "owner") => {
    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("email", email);
    if (error) {
      showToast("Failed to update role — check permissions", "error");
      return;
    }
    showToast("Role updated");
  };

  const getAllSessions = () => onlineSessions;

  const resetPassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, message: error.message };
    return { success: true, message: "passwordChanged" };
  };

  const setMenuData = (data: MenuCategory[]) => setMenuDataState(data);

  const toggleFavorite = (itemId: string) => {
    if (!session?.email) return false;
    const key = `kaffix_favs_${session.email.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    let newFavs: string[];
    let added = false;
    if (favorites.includes(itemId)) {
      newFavs = favorites.filter((id) => id !== itemId);
    } else {
      newFavs = [...favorites, itemId];
      added = true;
    }
    setFavorites(newFavs);
    localStorage.setItem(key, JSON.stringify(newFavs));
    return added;
  };

  const addToCart = (itemId: string, quantity: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === itemId);
      if (existing) {
        return prev.map((c) => (c.itemId === itemId ? { ...c, quantity: c.quantity + quantity } : c));
      }
      return [...prev, { itemId, quantity }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((c) => c.itemId !== itemId));
  };

  const updateCartQty = (itemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) => prev.map((c) => (c.itemId === itemId ? { ...c, quantity: qty } : c)));
  };

  const clearCart = () => setCart([]);

  const findItem = (id: string): MenuItem | undefined => {
    for (const cat of menuData) {
      const it = cat.items.find((i) => i.id === id);
      if (it) return it;
    }
    return undefined;
  };

  const cartTotal = cart.reduce((sum, c) => {
    const item = findItem(c.itemId);
    return sum + (item ? effectivePrice(item) * c.quantity : 0);
  }, 0);

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const addReview = async (itemId: string, rating: number, comment: string) => {
    if (!session?.email) return;
    const { error } = await supabase.from("reviews").insert({
      item_id: itemId,
      user_email: session.email,
      rating,
      comment,
    });
    if (error) {
      showToast("Failed to submit review: " + error.message, "error");
    }
  };

  const getItemReviews = (itemId: string) => reviews.filter((r) => r.itemId === itemId);
  const getItemAverageRating = (itemId: string) => {
    const itemReviews = reviews.filter((r) => r.itemId === itemId);
    if (itemReviews.length === 0) return 0;
    return itemReviews.reduce((sum, r) => sum + r.rating, 0) / itemReviews.length;
  };

  const showToast = (msg: string, type: string = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message: msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  return (
    <AppContext.Provider
      value={{
        lang, toggleLang, t, darkMode, toggleDarkMode,
        session, isLoggedIn: !!session, isOwner: session?.isOwner || false, authLoading,
        login, signup, logout, resetPassword, users, changeUserRole, getAllSessions,
        menuData, setMenuData,
        dailySpecials, updateDailySpecials,
        favorites, toggleFavorite,
        cart, addToCart, removeFromCart, updateCartQty, clearCart, cartTotal, cartCount,
        reviews, addReview, getItemReviews, getItemAverageRating,
        showToast, toasts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
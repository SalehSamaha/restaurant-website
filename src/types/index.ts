export interface MenuItem {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
  descriptionAr?: string;
  descriptionEn?: string;
  isNew?: boolean;
  isPopular?: boolean;
  emoji?: string;
  imageUrl?: string;
  isAvailable?: boolean; // defaults to true; false = "Sold Out" on the public menu
  discountPercent?: number | null; // e.g. 20 = 20% off; null/undefined = no discount
}

export interface MenuCategory {
  id?: string;
  nameAr: string;
  nameEn: string;
  items: MenuItem[];
}

export interface User {
  email: string;
  password: string;
  createdAt: string;
  role?: "member" | "admin" | "owner";
}

export interface Session {
  email: string;
  isAdmin: boolean;
  isOwner: boolean;
}

export interface CartItem {
  itemId: string;
  quantity: number;
  notes?: string;
}

export interface Review {
  id: string;
  itemId: string;
  userEmail: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export type Language = "ar" | "en";

export interface DailySpecials {
  enabled: boolean;
  items: { itemId: string; specialPrice: number }[]; // up to 3, owner sets the exact special price
}

export interface ToastMessage {
  id: string;
  message: string;
  icon?: string;
  type?: "success" | "error" | "info";
}

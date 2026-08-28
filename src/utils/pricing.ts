import type { MenuItem } from "../types";

/** Returns the price a customer actually pays, after any active item discount. */
export function effectivePrice(item: Pick<MenuItem, "price" | "discountPercent">): number {
  if (!item.discountPercent || item.discountPercent <= 0) return item.price;
  const discounted = item.price * (1 - item.discountPercent / 100);
  // Round to nearest whole unit of currency (halalas/fils-level precision isn't needed here).
  return Math.round(discounted);
}

export function hasDiscount(item: Pick<MenuItem, "discountPercent">): boolean {
  return Boolean(item.discountPercent && item.discountPercent > 0);
}

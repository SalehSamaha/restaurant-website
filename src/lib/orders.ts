import { supabase } from "./supabase";

export interface OrderLineItem {
  name: string;
  quantity: number;
  price: number;
}

export interface SubmitOrderInput {
  items: OrderLineItem[];
  total: number;
  currency: string;
  customerName: string;
  fulfillment: "pickup" | "delivery";
  preferredTime: string;
  notes: string;
}

function generateOrderCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

// Stores full order contents (items, total, and any name/notes the customer
// provided) so staff can view and manage orders from the Orders tab without
// reopening WhatsApp. This is disclosed in the Privacy Policy — see
// LegalModal.tsx. The 4-digit order code is shown to the customer and staff
// can ask for it before handing over a delivery/pickup, so a name alone
// isn't enough to claim someone else's order.
export async function submitOrder(input: SubmitOrderInput): Promise<string> {
  const orderCode = generateOrderCode();
  try {
    const { error } = await supabase.from("orders").insert({
      order_code: orderCode,
      items: input.items,
      total: input.total,
      currency: input.currency,
      customer_name: input.customerName || null,
      fulfillment: input.fulfillment,
      preferred_time: input.preferredTime || null,
      notes: input.notes || null,
    });
    if (error) throw error;
  } catch {
    // Never block a customer's WhatsApp order if the database write fails —
    // the order still goes through via WhatsApp either way.
  }
  return orderCode;
}

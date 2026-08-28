import { supabase } from "./supabase";

export type GrowthEventType =
  | "site_visit"
  | "menu_view"
  | "whatsapp_click"
  | "order_click"
  | "qr_scan"
  | "review_click";

const SESSION_KEY = "kaffix_growth_session";

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

// Intentionally records no names, emails, IP addresses, or order contents.
// It is lightweight first-party conversion tracking for the cafe owner.
export async function trackGrowthEvent(type: GrowthEventType, metadata: Record<string, string | number> = {}) {
  try {
    await supabase.from("growth_events").insert({
      event_type: type,
      session_id: getSessionId(),
      metadata,
    });
  } catch {
    // Analytics must never interrupt a customer's visit or order.
  }
}

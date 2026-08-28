// Central place for everything client-specific. Update these fields when
// reselling this template to a new cafe/restaurant — nothing else in the
// codebase should need to change.
export const siteConfig = {
  name: "RULE",
  nameAr: "رول",
  tagline: "CAFE",
  // SEO / local discovery — replace every placeholder before client launch.
  siteUrl: "https://YOUR-DOMAIN.com",
  description: "RULE Cafe in Riyadh — browse our menu, discover today's specials, and order on WhatsApp.",
  address: "3382 King Abdullah Rd, Al Faruq, Riyadh 12461",
  city: "Riyadh",
  latitude: "24.7393409", // optional but recommended, e.g. "24.7136"
  longitude: "46.6902788", // optional but recommended, e.g. "46.6753"
  businessType: "CafeOrCoffeeShop",
  cuisine: "Coffee, Cafe",
  priceRange: "$$",
  ogImage: "", // optional: a real branded 1200x630 image URL
  heroImageUrl: "https://images.unsplash.com/photo-1558473399-6773c890474c?fm=jpg&q=80&w=2400&auto=format&fit=crop", // full-bleed hero photo — a real shot of the cafe's space, drink, or counter works best. Leave blank to use the plain brand-color hero.
  phone: "0572706287",
  whatsappNumber: "966572706287", // international format, no + or spaces
  instagramHandle: "@rule.cafe",
  instagramUrl: "https://instagram.com/rule.cafe",
  tiktokHandle: "", // no confirmed TikTok account found for this client — leave blank rather than guess
  tiktokUrl: "",
  // Get this per client: search the business on Google Maps, click "Write a
  // review," and copy the URL from the address bar. Leave blank to hide the button.
  googleReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJJSY1WUsDLz4Rc40acOsXySk",
  // Only list a delivery app here once you've CONFIRMED the client's own
  // profile actually exists on it (search the app itself, not Google) —
  // showing an app the customer isn't actually on is worse than showing none.
  // Options: "Jahez" | "HungerStation" | "The Chefz" | "ToYou"
  deliveryApps: ["Jahez"] as const,
};

// Auto-generates a Google Maps embed/link from the business name, so no
// hardcoded coordinates are needed per client.
export const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
  siteConfig.name
)}&output=embed`;

export const mapSearchUrl = `https://www.google.com/maps/search/${encodeURIComponent(
  `${siteConfig.name} ${siteConfig.address} ${siteConfig.city}`
)}`;

# Kaffix Website Template — Project Notes

Read this first if you're picking up this project cold (new AI assistant,
new dev, or future-me forgetting the details). This explains what the
project is, what's been built, what's still fake/missing, and why key
decisions were made. Last updated after the Orders system, Growth
Center, discount engine, and full RLS security audit; RULE's real
business details confirmed via Google Maps (2026-08-28).

## What this is

A React + TypeScript + Vite + Tailwind + Supabase website template,
originally built for a specific cafe ("Kaffix Cafe" in Riyadh), now
genericized into a **reusable, sellable template** for cafes/restaurants.

**Business model:** built by Saleh (19, Riyadh) to sell to small
cafes/restaurants. Pricing: **6,500 SAR one-time** (anchored against a
stated 8,000–10,000 SAR "normal" price, framed as early/launch pricing
for first clients) **+ 300 SAR/month recurring** for hosting/support,
starting from client #1 — not deferred until later. Reasoning:
hosting/Supabase costs are recurring (~200 SAR/month Supabase + domain),
so a one-time-only fee loses money over time.

**Ownership/access model (decided):** each client gets their own fully
separate deployment — own Supabase project, own hosting/domain. Saleh
(under his father's business registration) retains infrastructure
control: the Supabase project, hosting account, and domain stay under
his account. The client gets an app-level `owner` role — full control
over *their own site's content* (menu, hours, specials, discounts,
orders) via the admin panel, but no access to hosting/domain/database
infrastructure. This is deliberate: it preserves the recurring-revenue
model (client can't migrate off or lock Saleh out) while still giving
the client meaningful day-to-day control. Since each client is a fully
separate Supabase project (not a shared multi-tenant database), this
scoping is structural, not something that needed extra code — there's
no other client's data in a given project to accidentally expose.

**Legal/business status:** Freelance Work Document (تصريح العمل الحر)
will be obtained under Saleh's father's name rather than Saleh's own.
Saleh will be the one directly handling sales conversations and demos
with clients; the business name on the contract just needs to be
disclosed upfront so the client isn't surprised later. A reusable
written client agreement (Word doc) has been drafted covering scope,
the 6,500 + 300/month pricing, payment terms, ownership of
hosting/domain during the subscription, and cancellation. **Still
missing from the agreement: an explicit liability clause stating the
client owns their own legal/food-safety/business-license compliance —
not yet drafted, needs to be added before the first real signature.**

**Target next step / current outreach plan:** Saleh is heading back to
Riyadh shortly and plans to approach cafes in person (not cold-calling —
walking in with a working demo on his phone is a much stronger first
impression than a cold call from an unknown number). Outreach target
list built via Google Maps search, split into three tiers:
- **No website, contact first:** RULE, UNSORSO CAFE, From The Last
- **Instagram/bio-link only, good targets:** Wisdom Cafe, Ba'a Bakehouse,
  Air Speciality Coffee
- **Already has a real website, deprioritized:** Cafe Tale, Sica, Bearu
  Family Cafe
- Deliberately excluded: large chains (Urth Café, Avril, Avindar, 9th
  Street Roasters) — likely already have agencies

**Competitive check (real data point for the pitch):** Cafe Tale's live
site was checked directly — it's a GoDaddy template with no online
menu, no ordering, no admin backend, generic filler copy. Confirms the
Kaffix template isn't just "as good as" local competition — for actual
ordering functionality, most local competitors currently have nothing
comparable at all.

**RULE is the first real target — confirmed business details (found via
Google Maps, 2026-08-28):**
- Full address: 3382 Tariq Al Malik Abdullah, 6307, Al Faruq District,
  Riyadh 12461, Saudi Arabia
- Coordinates: 24.7393409, 46.6902788
- Rating: 4.5 stars, 1,346 reviews — an established, well-reviewed cafe,
  not a struggling one; the pitch angle is "you deserve better online
  presence than you have," not "you need help surviving"
- Hours: 6:00 AM – 12:00 AM daily, except Friday 11:00 AM – 12:00 AM
- Known menu signals from reviews: French toast (Belgian chocolate,
  coconut, pistachio), pour-over/V60 coffee (Ethiopian, Colombian beans),
  espresso — positions as a serious specialty-coffee cafe, not a casual
  chain
- One recent negative review flags a service/discrimination complaint —
  worth being aware of as context, not something to bring up unprompted
- Still needed directly from the owner (not derivable from Google Maps):
  exact WhatsApp/phone number for orders, Instagram/TikTok handles,
  Google review link — required before the `site.ts` config swap can
  be finished
- **Separate outstanding blocker, not dependent on RULE:** Saleh's own
  personal phone number is still live in `site.ts` from testing the
  order flow — must be swapped to a dedicated business/test number
  before RULE (or anyone) demos or tests the live order flow.

**Business/studio branding decision:** the studio itself will be
branded under Saleh's own name going forward, not "Kaffix" — the
original name is an actual unrelated real cafe in Riyadh with no
affiliation, and each client's site is branded as the client's own
business anyway (e.g. "RULE"), so the studio name barely surfaces to
end customers.

**Pricing decision (updated):** first 2-3 clients get a "founding
client" rate of 6,500 SAR one-time + 400 SAR/month, explicitly chosen
to generate early capital. Client #4 onward will be priced higher —
target model is subscription-weighted (~700 SAR/month average including
upsells like loyalty features and AI poster generation), reasoning
being recurring revenue compounds far better than one-time fees at
scale. **Still outstanding: an explicit "founding client rate, limited
to first 2-3 clients" clause needs to be added to the client agreement
template before any signature** — protects against future clients
comparing rates and feeling shortchanged, and gives a clean, pre-agreed
basis for raising prices later rather than an arbitrary-feeling increase.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion (animations)
- Supabase: Postgres DB, Auth, Realtime, Storage
- Deployed on Netlify (auto-deploy from GitHub `main` branch)

## Repo / deployment

- GitHub: `github.com/SalehSamaha/restaurant-website`
- Netlify site: `beamish-semifreddo-5ab097.netlify.app`
- Netlify build command: `npm run build`, publish dir: `dist`
- Standard update workflow: edit → `npm run dev` to preview locally →
  `git add . && git commit -m "..." && git push` → Netlify auto-deploys
  from the push, watch the Deploys tab in the Netlify dashboard.
- `.env` is gitignored — never committed. Contains `VITE_SUPABASE_URL`
  and `VITE_SUPABASE_ANON_KEY`, also set as Netlify environment variables
  (required at build time since Vite bakes them in at build, not runtime).
  Find the actual values in the project's local `.env` file or the
  Netlify dashboard under Site settings → Environment variables.
- **Custom domain: still pending — deliberately the last step**, planned
  after the rest of the template/feature work is finished.
- **Project naming convention (new):** each client's Supabase project
  and hosting project should be named after that client's cafe (e.g. a
  project for a cafe called "RULE" gets named `rule` / `rule-riyadh`),
  not a generic "kaffix-clientname" pattern — keeps a growing client
  list easy to track at a glance.

## Rebranding a copy for a new client

Most client-specific content lives in **`src/config/site.ts`** — name,
address, city, phone, WhatsApp number, Instagram/TikTok, Google review
link. Change that file and redeploy. The map embed/link **and** the
location search link both auto-generate from `siteConfig.name` +
`address` + `city` — no hardcoded coordinates or manual Google Maps URL
copying needed. One caveat worth testing per client: the map is
generated by *searching* the business name on Google, not by pinning
exact coordinates — if a new cafe's Google Maps listing name doesn't
exactly match what's in `site.ts`, the embed can resolve to the wrong
place. Test the real embed link with the client's actual name/address
before considering location "done."

`index.html` also needs its `<title>`, `<meta name="description">`,
`og:title`, `og:description`, and `og:url` tags updated to match —
these are static HTML on purpose (link-preview scrapers don't execute
JavaScript). Comment block at the top of `index.html` marks exactly
which lines to change.

**Per-client variation toolkit** — beyond the required config swap, to
avoid every client's site looking like an obvious reskin of the last
one: (1) section order, (2) hero image, (3) site description/copy,
(4) color palette, (5) font pairing, (6) hero layout style (full-bleed
parallax vs. split-image vs. centered-card), (7) copy tone/language
balance (Arabic- vs. English-leaning), (8) specials/menu grouping (tabs
vs. long scroll), (9) menu icon/emoji style (cozy vs. modern-minimalist),
(10) which footer/social links are shown. **Backlog item for client #2+
(not blocking client #1):** a second menu-card visual layout — right
now every client's menu card has the identical image-box + favorite/
review-icon layout; worth a second variant once there's an actual
second client to differentiate against.

## Design system (luxury redesign, now white/latte palette)

The original palette (`kaffix-green`, `kaffix-dark-green`,
`kaffix-darker-green`, `kaffix-cream`, `kaffix-brown`, `kaffix-gold`) is
still defined in `src/index.css` under `@theme`, but the site has since
moved toward a lighter, near-white base with warm beige accents rather
than the heavier brand-green surfaces the names suggest:

- `kaffix-ink` (`#241a14`) — near-black warm text
- `kaffix-brass` (`#b5893f`) / `kaffix-brass-dark` (`#7d5c25`) — muted
  gold accent for buttons, active states, highlights
- `kaffix-maroon` (`#7a3b3b`) — quiet accent for badges, destructive
  actions, and discount pricing
- `kaffix-line` — hairline border/divider color
- `kaffix-white` (`#fffdf9`) — near-white base, used across Navbar,
  Hours, Location, Delivery, LegalModal, SpecialsBanner
- `kaffix-latte` (`#e6d3a8`) — a delicate beige, explicitly described in
  code as "like a Spanish latte," used specifically in the Menu section
  to distinguish it from the brighter accent used elsewhere

Utility classes: `.shadow-luxe` / `.shadow-luxe-hover`, `.divider-luxe`,
`.eyebrow-luxe`.

## Database schema (Supabase)

Run in SQL Editor for a fresh client Supabase project, in this order:
core schema (assumed to already exist per-template: `categories`,
`menu_items`, `profiles`) → `supabase/orders-system.sql` →
`supabase/growth-system.sql` → the discount migration below.

```sql
-- Menu photo support
alter table menu_items add column if not exists image_url text;

-- Storage bucket for uploaded menu photos
insert into storage.buckets (id, name, public)
values ('menu-photos', 'menu-photos', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload menu photos"
on storage.objects for insert to authenticated
with check (bucket_id = 'menu-photos');

create policy "Public can view menu photos"
on storage.objects for select to public
using (bucket_id = 'menu-photos');

-- Login activity tracking (for admin panel chart)
create table if not exists login_events (
  id uuid default gen_random_uuid() primary key,
  user_email text,
  created_at timestamptz default now()
);
alter table login_events enable row level security;
create policy "Authenticated users can log logins"
on login_events for insert to authenticated with check (true);
create policy "Authenticated users can read login activity"
on login_events for select to authenticated using (true);

-- Reviews (shared/synced via Realtime)
create table if not exists reviews (
  id uuid default gen_random_uuid() primary key,
  item_id uuid references menu_items(id) on delete cascade,
  user_email text not null,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now()
);
alter table reviews enable row level security;
create policy "Anyone can read reviews"
on reviews for select to public using (true);
create policy "Authenticated users can post reviews"
on reviews for insert to authenticated with check (true);

-- Per-item / per-category discount support (new)
alter table menu_items add column discount_percent numeric;
```

`supabase/orders-system.sql` and `supabase/growth-system.sql` hold the
full table + RLS policy definitions for the Orders and Growth Center
systems described below — run both as-is on any new client project.

**Important: enable Realtime replication per table** — not global,
each table needs adding to the `supabase_realtime` publication
individually. Make sure `profiles`, `reviews`, `login_events`, and
`orders` are all enabled on any new project.

**Auth settings required in Supabase dashboard:**
- Authentication → Providers → Email → "Confirm email" turned **off**
- Authentication → URL Configuration → Site URL and Redirect URLs set to
  the real deployed URL
- **Leaked-password protection (Attack Protection tab) requires a
  Supabase Pro-plan subscription** — attempted on the free tier and
  blocked with an explicit paywall error. Decided not worth upgrading
  for this; skipped deliberately, not an oversight.

## Features/fixes completed

**Core (pre-existing):** role system (member/admin/owner), cart-to-
WhatsApp order flow, generic branding via config file, menu photo
upload, luxury UI redesign, real admin stats (Users/Sessions/login
chart via Realtime Presence), synced reviews table, Google review
button, site-wide QR code generator (Admin Panel → QR Code tab, points
at `window.location.origin` automatically).

**Orders system (new this pass):** full staff-facing Orders tab —
customer places an order via cart → WhatsApp, gets a 4-digit pickup
confirmation code on-screen, cart clears automatically. Staff can mark
an order done or delete it (confirm-before-delete). Schema and RLS in
`supabase/orders-system.sql`. **Known gap: no automatic retention/
cleanup job exists for old orders** — despite an earlier assumption
that a 30-day auto-delete was in place, a direct check of `cron.job`
and the database's functions confirmed nothing scheduled exists. Orders
will accumulate indefinitely unless manually deleted. If this matters
later, needs either a `pg_cron` job or a scheduled Supabase Edge
Function — neither exists yet.

**Growth Center (new this pass, Admin Panel → Growth Center tab):**
- Visitor/conversion analytics: unique visits, menu views, WhatsApp
  clicks, order clicks, QR scans, review clicks — pulled from
  `growth_events`
- Google Business Profile monthly checklist (persisted per month)
- **Promotion engine:** owner schedules a bilingual seasonal offer
  (title/body/CTA in Arabic + English, start/end date-time); shows
  automatically as a site-wide banner between Daily Specials and Menu
  while the current time falls inside the scheduled window. Defaults
  the "starts" field to right now when the form opens (previously
  defaulted to blank, which caused real confusion — a promotion with a
  future start time "not showing" isn't a bug, it hasn't started yet).
  A hint line under the date fields now also explains this. **Publishing
  a promotion does NOT automatically discount menu prices** — that's a
  separate, deliberate decision; see Discount engine below for why.
- **Case-study capture:** save a title, before/after summary, optional
  owner testimonial, and a snapshot of the real analytics numbers as a
  "case study" — publish/unpublish/delete supported. Purpose: after a
  client has live results, save real numbers + a testimonial as social
  proof for the *next* pitch, rather than writing generic sales copy.
- Full Arabic translation pass completed — every string in this panel
  (buttons, labels, toasts, checklist items) was previously English-only
  despite the rest of the app being bilingual; now fully bilingual.

**Discount engine (new this pass):** per-item and per-category
percentage discounts, added because a promotion banner announcing
"20% off" with no actual price change looked broken/dishonest to a
customer. Implementation: `discount_percent` column on `menu_items`,
computed via a single shared helper (`src/utils/pricing.ts`) rather than
mutating the stored price — original price is never overwritten, so
removing a discount is one click, not re-entering a forgotten number.
Flows correctly through: menu display (strikethrough original + sale
price) → cart line items → cart total → the actual WhatsApp order
message text. Admin controls: a per-item "Discount" button (prompts for
a percent, shows current % on the button) and a per-category bulk
"Discount" button. Current UI uses a plain `window.prompt` — functional
but rough; a proper inline input/slider is a reasonable post-launch
polish item once there's time, not a blocker.

## Security audit (completed this pass)

A full pass was done using Supabase's built-in security linter plus
manual RLS verification. Findings:

- **`profiles` table role-escalation risk — checked and confirmed
  safe.** Verified via direct SQL: the UPDATE policy on `profiles`
  restricts role changes to users where `get_my_role() = 'owner'`
  (Postgres reuses the `USING` clause as the check when no separate
  `WITH CHECK` is given — a `member` cannot self-promote even by calling
  the Supabase client directly from devtools). New signups always land
  as `member` via a hardcoded value in the `handle_new_user()` trigger
  function — not derived from anything client-controlled.
- **`daily_specials` table had a real gap — since fixed.** Its INSERT
  and UPDATE policies were originally `USING (true)`/`WITH CHECK (true)`
  for any `authenticated` user, meaning any signed-up customer account
  (not just staff) could create or modify daily specials. Replaced with
  a single `for all using (is_staff()) with check (is_staff())` policy.
  Confirmed fixed via a follow-up linter re-scan.
- **Remaining linter warnings reviewed and are non-issues:** permissive
  INSERT policies on `orders`, `growth_events`, and `login_events` are
  intentional (anonymous customers/visitors need to insert without
  being logged in). The 10 "SECURITY DEFINER function callable by
  anon/authenticated" warnings are all read-only role-check helper
  functions (`get_my_role()`, `is_owner()`, `is_staff()`) plus the
  signup trigger — none are exploitable. The public storage-bucket
  listing warning on `menu-photos` is fine since those photos are
  meant to be public.
- **Leaked-password protection** — see Auth settings section above;
  requires Pro plan, deliberately not upgraded for.

## Known non-issues / deliberate decisions

- No online payment — cart checkout is WhatsApp-message-based by design.
- No multi-tenant dashboard — each client gets their own deployed copy;
  see Ownership/access model above for the reasoning.
- Single site-wide QR code rather than per-table codes.
- Promotions don't auto-discount menu prices — that's what the separate
  discount engine is for; keeping them decoupled means a promotion can
  be a plain announcement (e.g. "new seasonal drink") without forcing a
  price change, and a discount can exist without needing an active
  promotion banner.

## Planned but not yet built (roughly in priority order)

- **Liability clause in the client agreement** — not yet drafted, needed
  before the first signature.
- PDF menu import (deliberately deferred until there's a real client PDF
  to test against).
- Loyalty system — not scoped in detail yet.
- AI-generated "studio shot" product photos as a paid upsell — must be
  marketed honestly as AI-enhanced, never implied to be traditional
  photography.
- AI-generated promotional poster upsell — the Growth Center's "Copy
  poster brief" button already generates a usable AI-image-generation
  prompt from the current promotion's details, so this upsell is
  partially tooled already; still needs an actual pricing/delivery
  decision (floated at 20 SAR each / 80 for 5, possibly underpriced —
  30-35 SAR each suggested as a better test point).
- Physical wooden QR table stands — hardware upsell, ties into the
  existing QR code feature.
- Real product photos for the live demo.
- Custom domain — deliberately last.
- Second menu-card visual layout — see Per-client variation toolkit
  above; a client #2+ problem, not blocking RULE.
- Order retention/cleanup automation — see Orders system gap above.

## Working style notes (for whoever picks this up)

Saleh is non-technical-but-learning — comfortable running terminal
commands when given exact copy-pasteable steps, building familiarity
with git/VS Code/Supabase dashboard navigation. He's explicitly asked
for direct, honest feedback rather than agreement — push back on weak
assumptions rather than validating them by default. He verifies claims
himself before trusting them (e.g. asked for the actual SQL to check
RLS policies rather than taking "it's fine" at face value) — a good
habit worth continuing to encourage rather than short-circuiting with
reassurance alone.

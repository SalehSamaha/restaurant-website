# Kaffix — Cafe & Restaurant Website Platform

A full-stack, bilingual (Arabic/English) website template for cafes and restaurants, built to be reused across clients via a single config-file swap. Backed by Supabase (auth, database, storage).

## Core features

- **Menu system** — categorized menu with photos, availability toggling, and per-item or per-category discounts
- **Ordering** — cart → WhatsApp checkout → 4-digit pickup confirmation code, with a full staff-facing Orders tab (view, mark complete, delete)
- **Admin panel** — role-based access (`member` / `admin` / `owner`), menu management, category management, discount controls, order management
- **Growth Center** — visitor/conversion analytics (visits, menu views, WhatsApp clicks, order clicks, QR scans, review clicks), a scheduled promotion/banner engine, and case-study capture for building a client results portfolio
- **Daily Specials** and **site-wide promotion banner**
- **Reviews system**, **legal/privacy modal**, **SEO metadata**
- **Full Arabic/English translation coverage**, including the admin panel

## Per-client customization

Everything client-specific lives in `src/config/site.ts` — name, address, city, phone, WhatsApp number, socials, Google review link. The Google Maps embed and search link auto-generate from the business name and address, so no manual map URL copying is needed per client.

Beyond config, a per-client site can also vary in: section order, hero image and layout style, font pairing, copy tone/language balance, menu grouping and emphasis, icon style, and which footer/social links are shown — see project notes for the full variation toolkit.

## Security

Row-Level Security is enforced on every table. Verified: only `owner`-role users can change roles; new signups always default to `member` via a database trigger (`handle_new_user`), with no client-controlled path to privilege escalation. Full Supabase security-linter pass completed — all flagged issues resolved or confirmed as intentional/non-issues.

## Setup

```bash
npm install
npm run dev
```

Requires a Supabase project with the schema from `supabase/orders-system.sql` and `supabase/growth-system.sql` applied, plus a `menu_items.discount_percent` column (see below).

### Required migration for discounts
```sql
alter table menu_items add column discount_percent numeric;
```

## Business model

This is licensed/hosted per client, not sold outright — the developer retains hosting, domain, and Supabase project control; the client gets an `owner`-role admin account scoped to their own site only. See client agreement template for terms (scope, payment, cancellation, liability).

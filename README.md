# Bert Thomas Electric — Website Rebuild

Modern redesign of [btelectric.com](https://btelectric.com) — a static site ready to deploy on Vercel in under 2 minutes.

## What's included

- **Homepage** — hero, services grid, why-us section, brand strip
- **Products** — full 48,000+ product catalogue with live search, sidebar filters (category, brand, HP, enclosure, voltage), pagination, and a slide-in detail panel with quote form
- **Services** — detailed service cards for all four service lines
- **About** — company story and stats
- **Contact** — structured quote request form with validation
- **Shared** — sticky nav, footer, skip link, mobile hamburger menu

## Deploy to Vercel (2 minutes)

### Option A — Vercel CLI
```bash
npm i -g vercel
cd btelectric
vercel
```
Follow the prompts. Done.

### Option B — GitHub + Vercel dashboard

1. Create a new GitHub repo (e.g. `btelectric-site`)
2. Push this folder:
   ```bash
   cd btelectric
   git init
   git add .
   git commit -m "Initial site"
   git remote add origin https://github.com/YOURNAME/btelectric-site.git
   git push -u origin main
   ```
3. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
4. Framework preset: **Other** (static)
5. Root directory: leave blank (or `.`)
6. Click **Deploy**

Vercel auto-detects `vercel.json` and sets up clean URLs.

## File structure

```
btelectric/
├── index.html              ← Homepage
├── vercel.json             ← Vercel routing (clean URLs, rewrites)
├── css/
│   └── style.css           ← Full design system
├── js/
│   ├── nav.js              ← Shared nav + footer injection
│   └── products.js         ← Catalogue search, filter, pagination
├── pages/
│   ├── products.html       ← Product catalogue page
│   ├── services.html       ← Services detail page
│   ├── about.html          ← About page
│   └── contact.html        ← Contact + quote form
└── data/
    └── products.json       ← 48,321 scraped products (3.6 MB)
```

## Local development

No build step needed — it's plain HTML/CSS/JS.

```bash
# Python (built-in)
cd btelectric
python3 -m http.server 3000
# open http://localhost:3000

# Node (if you prefer)
npx serve .
```

> **Note:** `products.json` loads via `fetch()` so you need a local server (not `file://`). The commands above handle this.

## Customisation notes

### Updating products
Replace `data/products.json` with a new export. The format is:
```json
[
  {"category":"Motor (A/C)","model":"F48H07A01","brand":"AO Smith","title":"AO SMITH MOTOR"},
  ...
]
```

### Adding real specs (HP, RPM, voltage etc.)
The product cards in `products.js` display `p.hp`, `p.rpm`, `p.frame`, `p.voltage`, `p.enclosure` if present. Enrich `products.json` with those fields and they appear automatically in the detail panel.

### Contact form
The form currently shows a success message on submit. To wire it to a real backend:
- **Formspree** (easiest): add `action="https://formspree.io/f/YOUR_ID"` to the `<form>` tag in `contact.html`
- **Vercel Functions**: add a `/api/contact.js` serverless function

### Fonts
Uses [Barlow + Barlow Condensed](https://fonts.google.com/specimen/Barlow) via Google Fonts. Works offline if you download and self-host them in `/css/fonts/`.

## Accessibility

- Skip-to-content link on every page
- Semantic landmarks (`<nav>`, `<main>`, `<aside>`, `<footer>`)
- `aria-label` on all interactive elements
- `aria-live` on search result count
- Keyboard navigable product table (Tab + Enter)
- Detail panel has `aria-hidden` toggled correctly
- Colour contrast meets WCAG AA

## Browser support

All modern browsers. No build tools, no framework dependencies, no Node required for production.

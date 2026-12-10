# SKYOWN digital menu

منيو SKYOWN الرقمي: صفحة واحدة تفتح من الموبايل، بدل ملف الـPDF.

A single-page, mobile-first digital menu for **SKYOWN — Cafe & Restaurant & Horse Club And Kids Area**.
Arabic first and RTL, English secondary, prices in EGP exactly as printed on the printed menu.

The published version lives at <https://files.instinct.com/wqhu2liygr7l-skyown>. This repo is the
same menu as plain static files: no build step, no dependencies, no external fonts or CDNs.

## What is in here

```
index.html                  the page (Arabic, RTL)
assets/style.css            all styling, including the brand palette
assets/app.js               renders the menu and drives the sticky category strip
data/menu.js                the menu itself: 31 sections, 279 priced items (window.SKYOWN_MENU)
assets/photos/              29 section photos cropped from the printed menu + the palm logo
```

`data/menu.js` is the single source of truth for the menu. It is a plain JSON payload assigned to
`window.SKYOWN_MENU`, which is why the page also works when you open `index.html` straight from
disk (no server, no `fetch`).

## Run it

Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Deploy it

The repo is plain static files, so any static host works as-is.

## The menu data

31 sections in two groups, the same order and wording as the printed menu:

- **البار / BAR** — 16 sections, 185 items
- **المطبخ / KITCHEN** — 15 sections, 96 items

279 priced items in total. Each item is `[arabic, english, price, subheading?, description?]`.

One thing is deliberately not in the build: **Smoked Turkey (printed page 33)**. The printed menu
leaves its price blank, so it is not listed here rather than shown with a guessed price. Nothing
else was added, renamed or re-priced.

Prices are the printed numbers in Egyptian pounds. No rounding, no service charge, no tax line.

## Photos

The section photos are crops from the printed menu's own pages. They illustrate sections, not every
item, and they are not an ingredient list.

## Credits

Menu content, prices, name and photos belong to SKYOWN.

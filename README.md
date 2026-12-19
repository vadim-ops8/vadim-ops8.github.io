# Vadym Yakymchuk — Portfolio

**Live:** https://vadim-ops8.github.io/

A single site: the portfolio on the home page and nine live demo projects in subfolders. **All brands are fictional.**

| Path | What it is |
|---|---|
| `/` | Portfolio: WebGL particles (sphere → project emblems), smooth scroll, shader previews, case studies |
| `/promin/` | **Promin** — 3D desk lamp configurator on Three.js: joints, finishes, light temperature with real shadows |
| `/gul/` | **Hul** — electronic music festival: a techno loop synthesised in the browser, visualiser, stage schedule, tickets |
| `/kvanta/` | **Kvanta** — fintech landing page with a live dashboard; `/kvanta/app.html` — account area: payments, invoices, taxes |
| `/zerno/` | **Zerno** — coffee roastery shop: lot pages `kava.html?id=…`, slide-out cart, 3-step `checkout.html` |
| `/ferum/` | **Ferum** — auto parts lead generation: 3-step quiz, VIN on the first screen, leads to Telegram |
| `/taip/` | **Taip** — Ukrainian typing speed test: WPM, chart, keyboard error heatmap |
| `/verkh/` | **Verkh** — mountain route: procedural topographic map, elevation profile synced with the map, gear checklist |
| `/kolir/` | **Kolir** — poster generator: OKLCH palettes, four styles, history, PNG export |
| `/emal/` | **Emal** — dental clinic with an AI front-desk chatbot (Ema): answers from a knowledge base, books into the doctors' schedule via an in-chat slot picker, callback handoff, clinic log. Claude via `netlify/functions/emal-chat.mjs` (`ANTHROPIC_API_KEY`), scripted demo mode on GitHub Pages |
| `/hlyna/` | **Hlyna** — handmade ceramics online store: catalogue with filters, product page with magnifier and glaze variants, cart with bundle discount, promo code and free-shipping bar, checkout, wishlist, search |
| `/work/<project>/` | Case study screenshots (WebP): Ukrainian in the root, English in `en/` |

## Tech
Three.js (WebGL, custom shaders), GSAP + ScrollTrigger, Lenis, WebAudio, Canvas 2D, SVG, View Transitions API. No frameworks and no build step — plain HTML, CSS and JavaScript.

## Languages: EN / UA
Every page has an EN / UA switcher. **English is the default**; the choice is remembered, and `?lang=uk` opens the Ukrainian version.
- `i18n.js` — shared module: translates text and attributes from a dictionary and picks up content that appears on the fly (quizzes, cart, toasts).
- `i18n/<project>.js` — UA → EN dictionaries for each site.
- Elements marked `data-no-i18n` are not translated (e.g. the practice words in the Taip typing test).

## Hosting
- **GitHub Pages** — everything works; Ferum lead forms run in demo mode.
- **Netlify** (optional) — additionally runs `netlify/functions/lead.mjs`, which forwards Ferum leads to Telegram (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`).

## Photos
Unsplash / Pexels (free licences, attribution not required). The Promin 3D scene and the visuals of Hul, Kvanta and Taip are generated in code.

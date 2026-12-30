# Bake Calculators — bake.devtechlabs.xyz

Static tool website by DevTech Labs (Muhammad Hamza): sourdough hydration,
starter feeding and baker's percentage calculators that share one saved bake
plan (localStorage `bake-planner-v1`), in grams and ounces, with a printable
plan on every tool.

## Pages
- `/` — homepage / cluster hub with saved-plan summary
- `/sourdough-hydration-calculator/` — true hydration check + target-hydration mode
- `/starter-feeding-calculator/` — 1:1:1 / 1:2:2 / 1:5:5 / custom, target total, reserve, discard
- `/bakers-percentage-calculator/` — percentages of flour, scale to flour or dough weight
- `/about/`, `/contact/`, `/privacy-policy/`, `/cookie-policy/`, `/terms/`, `404.html`

## Tech
Plain HTML/CSS/JS, no build step, no external fonts/CDNs/images (inline SVG
only, og.png generated locally). Shared `assets/styles.css` + `assets/shared.js`;
per-tool JS in `assets/` with `defer`. Clean URLs via folder/`index.html` +
`vercel.json` (`cleanUrls`, `trailingSlash`). Language switcher EN/ES/UR/HI
(`assets/i18n.js`, Urdu RTL; guides stay in English).

## Honesty rules
- Timings are labelled estimates; starter readiness by look, smell, doubling.
- Mouldy or pink/orange-streaked starter must be discarded — stated on-page.
- No tracking; localStorage disclosed in privacy/cookie policies.

## Deploy (coordinator — NOT done by builder)
Static deploy to Vercel, attach `bake.devtechlabs.xyz`, add Search Console
property, submit `sitemap.xml` (9 URLs), request indexing, Ahrefs Free audit.
Contact: hamzarajpoot0312615@gmail.com. Last updated 30 December 2026.

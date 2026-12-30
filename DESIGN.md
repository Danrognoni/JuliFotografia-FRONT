# DESIGN.md — Julieta Marateo Fotografía ("Luz Atlántica · Monografía de Sala")

## Visual World & Mode
- **Surface Mode:** `Experience` (fine-art & editorial photography monograph where real photographs lead from the first pixel and the interface recedes).
- **Artistic Direction:** Inspired by museum photobooks (MACK Books, Aperture) and coastal darkroom clarity — alternating between deep mineral obsidian rooms and crisp gallery limestone walls.

## Color Tokens
- `--gallery-obsidian: #0d0e0d` — Primary darkroom ground (Hero, Darkroom Interlude, Contact, Footer, dark monograph rooms).
- `--gallery-slate: #151716` — Elevated tonal darkroom surface.
- `--gallery-limestone: #f4f2ec` — Daylight gallery wall ground (Portfolio exhibition, daylight album monographs).
- `--gallery-ivory: #f8f6f1` — Soft archival paper ground (About spread).
- `--gallery-paper: #eae6dd` — Warm archival stone ground (FAQ ledger).
- `--gallery-ink: #141514` — Primary ink on light surfaces (WCAG AAA contrast).
- `--gallery-brass: #cc9b6a` — Patinated coastal brass accent on dark surfaces (≥ 7:1 contrast on `#0d0e0d`).
- `--gallery-brass-deep: #875b30` — Deep ochre accent on light surfaces (≥ 5.4:1 contrast on `#f4f2ec`).

## Typography
- **Display & Editorial Serif:** `Baskervville` (Regular 400 + Italic 400) — high-craft book-printing serif used for headings, series titles, and monumental monograph signature.
- **Body & Interface Sans:** `Hanken Grotesk` (300, 400, 500, 600) — clean neo-grotesque for body copy (`max-w-[60ch]`, `16px+` floor), navigation, captions, and `tabular-nums` pricing/counts. No decorative monospace.
- **Scale:** Fluid `clamp()` tokens (`--text-monumental`, `--text-display`, `--text-chapter`, `--text-subdisplay`), `text-wrap: balance` on headings, `text-wrap: pretty` on prose.

## Component & Surface Discipline
- **Borderless Tonal Controls:** `.btn-tonal-dark`, `.btn-tonal-light`, `.btn-accent`, and tonal form inputs (`border: 1px solid transparent`) with visible `:focus-visible` brass rings — zero harsh 1px wireframe button boxes.
- **Zero AI-Template Clutter:** No kickers/eyebrows above headings, no decorative `01 / 02 / 03` section prefixes, no boxed service cards, no left-accent-border blockquotes, no `overflow-x: hidden` on `html`/`body`.
- **Photographic Layouts:**
  - Hero: Full-bleed opening photograph with localized edge scrims + 4-plate direct exhibition strip (`Paisajismo`, `Arquitectura`, `Producto`, `Moda`).
  - Portfolio: Dual mode (`Exposición` with varied monograph spreads + real album frame peeks, and `Índice` split-screen ledger with inline mobile thumbnails and sticky desktop preview).
  - Darkroom Interlude: Intimate author portrait + touch-snap horizontal Contact Sheet strip.
  - Fine Art Prints: Museum passe-partout archival mount (`.archival-mount` + `.archival-print-shadow`), semantic `<button>` triggers, accessible drawer + zoom lightbox, WhatsApp-only acquisition.
  - Album Monographs: Orientation-aware photobook spreads (`wide`, portrait `diptych`, `solo`) + Contact Sheet toggle + Museum Darkroom Lightbox with thumbnail filmstrip & keyboard/swipe controls.

## Motion & Performance Contract
- **Native View Transitions:** `@view-transition { navigation: auto; }` (0 JS).
- **CSS Scroll-Driven Animations:** Header progress bar and subtle darkroom parallax on the compositor thread when supported.
- **Visibility-First Reveals:** All sections render at `opacity: 1` by default; progressive arrival uses gentle physical `translate3d` / plate scale settle, honoring `prefers-reduced-motion: reduce`.
- **Astro Minimal-JS Budget:** Static HTML/CSS by default (FAQ uses native `<details>/<summary>`, zero JS); Preact islands strictly scoped to interactive Fine Art store, Album lightbox/canvas, and lazy-loaded Admin CMS.

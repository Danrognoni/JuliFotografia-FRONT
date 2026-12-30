# PRODUCT.md — Julieta Marateo Fotografía

## Product Truth
- **Subject:** Independent editorial, landscape, architecture, product, and fashion photographer **Julieta Marateo** (Técnica en Fotografía), based in **Mar del Plata, Argentina**.
- **Live URL:** `https://www.julietaph.workers.dev/`
- **Primary Audience:** Creative directors, brands, editorial clients, private session clients, and Fine Art print collectors discovering her visual sensibility and commissioning work or purchasing limited-edition physical prints.
- **Core Visitor Jobs:**
  1. Experience her photographic point of view immediately through real, high-resolution imagery.
  2. Explore curated photography series (`Paisajismo`, `Arquitectura`, `Producto`, `Moda`, and any future CMS-created albums) in both exhibition and index views, and inspect full series monographs with a museum-grade lightbox.
  3. Browse and inquire/purchase limited-edition Fine Art physical prints via direct prefilled WhatsApp message (`5492281311917`).
  4. Learn about Julieta's process, read frequently asked questions, and contact her directly via email form or WhatsApp/Instagram.
- **Preserved Functionality & Technical Constraints:**
  - Stack: **Astro 5 SSR** + **Cloudflare Workers** + **Cloudflare D1** + **Tailwind CSS v4** + **Preact Islands** (strict minimal-JS policy per `astro-client-performance`).
  - Admin CMS (`AdminBootloader`, `AdminWorkspace`, `AlbumAdminCanvas`) must remain 100% functional via preserved `data-admin-*` DOM mount points and custom events.
  - Physical store uses WhatsApp-only purchase flow (no Mercado Pago).
  - Native cursor only; compact responsive mobile menu; Spanish (Rioplatense) UI copy.
  - All images hosted on Cloudinary (`res.cloudinary.com/xsfcv0a8`) with responsive `f_auto,q_auto:good` transforms and explicit dimensions/aspect ratios.

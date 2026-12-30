# Julieta Marateo — Portfolio Fotográfico (Astro 5 + Preact Islands)

Frontend optimizado y migrado a **Astro 5 + Tailwind CSS v4 + Preact Islands**, manteniendo 100% de la estética editorial, animaciones GSAP/Lenis, tienda Fine Art con Mercado Pago y todo el CMS/Editor Canvas de Julieta completamente aislado del sitio público.

## Mejoras de performance clave
- **HTML SSR + Edge Caching (`s-maxage=60, stale-while-revalidate=300`)** en Vercel para `/` y `/album/[id]`.
- **0 bytes de JS de Admin/Editor Canvas** descargados por visitantes comunes (el `AdminWorkspace` y los editores canvas solo se importan dinámicamente si hay sesión admin activa o al abrir el login).
- **Sin JSON de fallback en el bundle cliente**: los fallbacks viven exclusivamente del lado servidor.
- **Lazy loading inteligente**: `fetchpriority="high"` solo en la foto principal del Hero, `loading="lazy"` debajo del fold y optimización automática de Cloudinary (`f_auto,q_auto:good,w_...`).

## Desarrollo & Build
```bash
cp .env.example .env
npm install
npm run dev
npm run build
```

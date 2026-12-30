import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { PhysicalPhotoItem, PhysicalStoreConfig } from '../../lib/types';
import {
  formatPrice,
  getContrastTheme,
  optimizePhotographyUrl,
  resolveEditorialBg,
  sanitizeWhatsAppDigits,
} from '../../lib/color-contrast';
import { isAdminAuthenticated, onAuthChange } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { toast } from '../../lib/toast';
import { startSmoothScroll, stopSmoothScroll } from '../../lib/motion';

const JULIETA_WHATSAPP = '5492281311917';

interface Props {
  initialConfig: PhysicalStoreConfig;
  initialPhotos: PhysicalPhotoItem[];
}

export default function PhysicalShowcaseIsland({ initialConfig, initialPhotos }: Props) {
  const [config, setConfig] = useState<PhysicalStoreConfig>(initialConfig);
  const [photos, setPhotos] = useState<PhysicalPhotoItem[]>(initialPhotos);
  const [filter, setFilter] = useState<'all' | 'available'>('all');
  const [selected, setSelected] = useState<PhysicalPhotoItem | null>(null);
  const [qty, setQty] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const touchStartY = useRef<number | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const syncAuth = (admin: boolean) => {
      setIsAdmin(admin);
      if (admin) {
        apiFetch<PhysicalPhotoItem[]>('/physical-photos/admin')
          .then(list => Array.isArray(list) && setPhotos(list))
          .catch(() => {});
      }
    };
    syncAuth(isAdminAuthenticated());
    const offAuth = onAuthChange(syncAuth);

    const onRefresh = () => {
      apiFetch<PhysicalStoreConfig>('/physical-store/config')
        .then(c => c && setConfig(c))
        .catch(() => {});
      const endpoint = isAdminAuthenticated() ? '/physical-photos/admin' : '/physical-photos';
      apiFetch<PhysicalPhotoItem[]>(endpoint)
        .then(list => Array.isArray(list) && setPhotos(list))
        .catch(() => {});
    };
    window.addEventListener('juli:physical-store-refresh', onRefresh);
    return () => {
      offAuth();
      window.removeEventListener('juli:physical-store-refresh', onRefresh);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    document.body.style.overflow = 'hidden';
    stopSmoothScroll();
    window.setTimeout(() => closeDrawerBtnRef.current?.focus(), 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomOpen) setZoomOpen(false);
        else closeDrawer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      startSmoothScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [selected, zoomOpen]);

  const bgType = config.backgroundStyle?.type || 'color';
  const bgValue = config.backgroundStyle?.value || '#121413';
  const resolvedColor = bgType === 'color' ? resolveEditorialBg(bgValue, '#121413') : '#121413';
  const theme = getContrastTheme(bgType === 'color' ? resolvedColor : '#121413');

  const sectionStyle = useMemo(() => {
    if (bgType === 'gradient') return { background: bgValue, color: '#f3f1eb' };
    if (bgType === 'image') {
      return {
        backgroundImage: `linear-gradient(to bottom, rgba(13,14,13,0.8), rgba(13,14,13,0.94)), url("${optimizePhotographyUrl(bgValue, 1800)}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#f3f1eb',
      };
    }
    return { backgroundColor: resolvedColor, color: theme.textPrimary };
  }, [bgType, bgValue, resolvedColor, theme.textPrimary]);

  const visiblePhotos = useMemo(
    () => (isAdmin ? photos : photos.filter(p => p.isActive !== false)),
    [photos, isAdmin]
  );

  const availableCount = useMemo(
    () => visiblePhotos.filter(p => !p.isSoldOut).length,
    [visiblePhotos]
  );

  const filtered = useMemo(
    () => (filter === 'available' ? visiblePhotos.filter(p => !p.isSoldOut) : visiblePhotos),
    [visiblePhotos, filter]
  );

  if (config.isVisible === false && !isAdmin) {
    return null;
  }

  const rawTitle = (config.sectionTitle || 'Fotos Físicas de Colección').trim();
  const featured = filtered[0] || null;
  const wall = filtered.slice(1);

  const cleanTitle = (t: string) => t.replace(/^["'“”]+|["'“”]+$/g, '');

  const openDrawer = (item: PhysicalPhotoItem, triggerEl?: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl || (document.activeElement as HTMLElement | null);
    setSelected(item);
    setQty(1);
    setZoomOpen(false);
  };

  const closeDrawer = () => {
    setSelected(null);
    setZoomOpen(false);
    window.setTimeout(() => lastTriggerRef.current?.focus(), 20);
  };

  const buildWhatsAppLink = (photo: PhysicalPhotoItem, quantity: number) => {
    const digits = sanitizeWhatsAppDigits(config.whatsappNumber, JULIETA_WHATSAPP);
    const title = cleanTitle(photo.title);
    const msg =
      quantity > 1
        ? `Hola Julieta, estaba interesado en la obra "${title}" (cantidad: ${quantity})`
        : `Hola Julieta, estaba interesado en la obra "${title}"`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  const handleDelete = async (photo: PhysicalPhotoItem, e: Event) => {
    e.stopPropagation();
    if (!confirm(`¿Eliminar “${photo.title}” de la tienda física?`)) return;
    try {
      await apiFetch(`/physical-photos/${encodeURIComponent(photo.id)}`, { method: 'DELETE' });
      setPhotos(prev => prev.filter(p => p.id !== photo.id));
      toast.success('Obra física eliminada');
    } catch (err: any) {
      toast.error(err?.message || 'Error eliminando la obra');
    }
  };

  const mountClass = theme.isLight ? 'archival-mount-light' : 'archival-mount';

  return (
    <section
      id="physical-store"
      class="w-full py-20 sm:py-28 lg:py-36 relative transition-colors duration-500"
      style={sectionStyle}
    >
      <div class="relative z-10 max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12">
        {config.isVisible === false && isAdmin && (
          <div class="mb-8 px-4 py-3 bg-amber-500/15 text-amber-200 text-xs flex flex-wrap items-center justify-between gap-3">
            <span><strong>Borrador / Oculto al público:</strong> Solo vos podés ver la sección Obras Físicas.</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-toggle-physical-visibility', { detail: true }))}
              class="px-3.5 min-h-[40px] bg-amber-400 text-[#0d0e0d] font-semibold uppercase tracking-wider cursor-pointer"
            >
              Publicar Sección
            </button>
          </div>
        )}

        {/* Section Header + Filter Switcher */}
        <div
          class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end pb-10 sm:pb-14 mb-12 sm:mb-16 border-b"
          style={{ borderColor: theme.borderColor }}
        >
          <div class="lg:col-span-7 space-y-3">
            <h2 class="editorial-title" style={{ fontSize: 'var(--text-display)', color: theme.textPrimary }}>
              {rawTitle}
            </h2>
            <p class="text-base font-light leading-relaxed max-w-[58ch]" style={{ color: theme.textSecondary }}>
              {config.sectionSubtitle}
            </p>
          </div>

          <div class="lg:col-span-5 flex flex-wrap items-center justify-between lg:justify-end gap-4">
            <div
              class="inline-flex items-center p-1"
              style={{ backgroundColor: theme.surfaceTonal }}
              role="group"
              aria-label="Filtrar ediciones físicas"
            >
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                class={`min-h-[40px] px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors duration-200 cursor-pointer tabular-nums ${
                  filter === 'all'
                    ? theme.isLight
                      ? 'bg-[#141514] text-[#f4f2ec]'
                      : 'bg-[#f3f1eb] text-[#0d0e0d]'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                Todas ({visiblePhotos.length})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'available'}
                onClick={() => setFilter('available')}
                class={`min-h-[40px] px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors duration-200 cursor-pointer tabular-nums ${
                  filter === 'available'
                    ? theme.isLight
                      ? 'bg-[#141514] text-[#f4f2ec]'
                      : 'bg-[#f3f1eb] text-[#0d0e0d]'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                Disponibles ({availableCount})
              </button>
            </div>

            {isAdmin && (
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-config', { detail: config }))}
                  class="px-3.5 min-h-[40px] bg-white text-neutral-900 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Configurar
                </button>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-photo', { detail: null }))}
                  class="px-3.5 min-h-[40px] bg-[#cc9b6a] hover:bg-[#ddb284] text-[#0d0e0d] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  + Obra
                </button>
              </div>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div class="py-16 text-center border-y" style={{ borderColor: theme.borderColor }}>
            <p class="font-display text-2xl italic opacity-75">No hay obras disponibles en esta vista.</p>
          </div>
        ) : (
          <div class="space-y-16 sm:space-y-24">
            {/* Lead Collector's Plate */}
            {featured && (
              <article class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative">
                <div class="lg:col-span-7 relative">
                  <button
                    type="button"
                    onClick={e => openDrawer(featured, e.currentTarget)}
                    aria-label={`Ver detalles y adquirir ${cleanTitle(featured.title)}`}
                    class={`group w-full ${mountClass} min-h-[300px] sm:min-h-[440px] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#cc9b6a] focus-visible:outline-offset-4`}
                  >
                    <img
                      src={optimizePhotographyUrl(featured.imageUrl, 1200)}
                      width="1000"
                      height="680"
                      alt={cleanTitle(featured.title)}
                      loading="lazy"
                      decoding="async"
                      class="max-h-[440px] w-auto max-w-full object-contain archival-print-shadow transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                    />
                  </button>

                  {featured.isSoldOut && (
                    <span class="absolute top-4 left-4 px-3 py-1 bg-[#0d0e0d]/90 text-[11px] uppercase tracking-[0.14em] text-[#c4c1b8]">
                      Agotada
                    </span>
                  )}
                  {!featured.isActive && isAdmin && (
                    <span class="absolute top-4 left-4 px-3 py-1 bg-amber-400 text-[#0d0e0d] text-[11px] font-semibold uppercase">
                      Oculta
                    </span>
                  )}
                  {isAdmin && (
                    <div class="absolute top-4 right-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-photo', { detail: featured }))}
                        class="w-10 h-10 bg-[#0d0e0d]/85 hover:bg-[#cc9b6a] text-white hover:text-[#0d0e0d] flex items-center justify-center cursor-pointer"
                        aria-label="Editar obra destacada"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        onClick={e => handleDelete(featured, e)}
                        class="w-10 h-10 bg-[#0d0e0d]/85 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        aria-label="Eliminar obra destacada"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                <div class="lg:col-span-5 space-y-6">
                  <div class="space-y-2">
                    <p class="meta-label" style={{ color: theme.accent }}>Edición destacada</p>
                    <h3 class="font-display text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.08]">
                      {cleanTitle(featured.title)}
                    </h3>
                    <p class="font-display text-2xl sm:text-3xl tabular-nums" style={{ color: theme.accent }}>
                      {formatPrice(featured.price, featured.currency)}
                    </p>
                  </div>

                  {featured.customAttributes?.length > 0 && (
                    <dl class="border-t divide-y" style={{ borderColor: theme.borderColor }}>
                      {featured.customAttributes.map((attr, idx) => (
                        <div
                          key={idx}
                          class="py-3 flex items-baseline justify-between gap-4 text-sm"
                          style={{ borderColor: theme.borderColor }}
                        >
                          <dt class="text-xs uppercase tracking-[0.12em]" style={{ color: theme.textMuted }}>
                            {attr.label}
                          </dt>
                          <dd class="font-light text-right">{attr.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div class="pt-2 flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppLink(featured, 1)}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn-accent"
                    >
                      <span>{featured.isSoldOut ? 'Consultar tirada' : 'Comprar por WhatsApp'}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <button
                      type="button"
                      onClick={e => openDrawer(featured, e.currentTarget)}
                      class={`${theme.isLight ? 'btn-tonal-light' : 'btn-tonal-dark'} cursor-pointer`}
                    >
                      Ver ficha técnica
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Curated Print Wall (2-col balanced gallery hang for remaining editions) */}
            {wall.length > 0 && (
              <div class={`grid grid-cols-1 sm:grid-cols-2 ${wall.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-8 lg:gap-10 items-start`}>
                {wall.map(photo => (
                  <article key={photo.id} class="relative flex flex-col gap-4">
                    <div class="relative">
                      <button
                        type="button"
                        onClick={e => openDrawer(photo, e.currentTarget)}
                        aria-label={`Ver detalles de ${cleanTitle(photo.title)}`}
                        class={`group w-full aspect-[4/3] ${mountClass} cursor-pointer focus-visible:outline-2 focus-visible:outline-[#cc9b6a] focus-visible:outline-offset-4`}
                      >
                        <img
                          src={optimizePhotographyUrl(photo.imageUrl, 900)}
                          width="800"
                          height="600"
                          alt={cleanTitle(photo.title)}
                          loading="lazy"
                          decoding="async"
                          class="max-h-full max-w-full object-contain archival-print-shadow transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        />
                      </button>

                      {photo.isSoldOut && (
                        <span class="absolute top-3 left-3 px-2.5 py-1 bg-[#0d0e0d]/90 text-[10px] uppercase tracking-[0.14em] text-[#c4c1b8]">
                          Agotada
                        </span>
                      )}
                      {isAdmin && (
                        <div class="absolute top-3 right-3 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-photo', { detail: photo }))}
                            class="w-9 h-9 bg-[#0d0e0d]/85 hover:bg-[#cc9b6a] text-white hover:text-[#0d0e0d] text-xs cursor-pointer"
                            aria-label={`Editar ${cleanTitle(photo.title)}`}
                          >
                            ✎
                          </button>
                          <button
                            type="button"
                            onClick={e => handleDelete(photo, e)}
                            class="w-9 h-9 bg-[#0d0e0d]/85 hover:bg-rose-600 text-white text-xs cursor-pointer"
                            aria-label={`Eliminar ${cleanTitle(photo.title)}`}
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>

                    <div class="pt-3 border-t space-y-2" style={{ borderColor: theme.borderColor }}>
                      <div class="flex items-baseline justify-between gap-3">
                        <h3 class="font-display text-2xl leading-snug">
                          {cleanTitle(photo.title)}
                        </h3>
                        <span class="text-sm font-medium tabular-nums shrink-0" style={{ color: theme.accent }}>
                          {formatPrice(photo.price, photo.currency)}
                        </span>
                      </div>

                      {photo.customAttributes?.length > 0 && (
                        <p class="text-xs font-light truncate" style={{ color: theme.textMuted }}>
                          {photo.customAttributes.slice(0, 2).map(a => a.value).join(' · ')}
                        </p>
                      )}

                      <div class="pt-2 flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={e => openDrawer(photo, e.currentTarget)}
                          class="editorial-link min-h-[44px] text-xs uppercase tracking-[0.14em] cursor-pointer"
                          style={{ color: theme.textPrimary }}
                        >
                          Ficha y compra →
                        </button>
                        <a
                          href={buildWhatsAppLink(photo, 1)}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="editorial-link min-h-[44px] text-xs uppercase tracking-[0.14em]"
                          style={{ color: theme.accent }}
                        >
                          WhatsApp ↗
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Acquisition Detail Drawer */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={cleanTitle(selected.title)}
          onClick={closeDrawer}
          class="fixed inset-0 z-[9990] bg-black/78 backdrop-blur-sm flex items-end md:items-stretch md:justify-end"
        >
          <div
            onClick={e => e.stopPropagation()}
            onTouchStart={e => { touchStartY.current = e.touches[0].clientY; }}
            onTouchEnd={e => {
              if (touchStartY.current != null && e.changedTouches[0].clientY - touchStartY.current > 80) {
                closeDrawer();
              }
              touchStartY.current = null;
            }}
            style={{ overscrollBehavior: 'contain' }}
            class="w-full md:max-w-[540px] max-h-[92dvh] md:max-h-full bg-[#121413] text-[#f3f1eb] overflow-y-auto flex flex-col shadow-2xl"
          >
            {/* Mobile Drag Handle */}
            <div class="md:hidden flex justify-center pt-3 pb-1">
              <span class="w-10 h-1 rounded-full bg-[#f3f1eb]/25" />
            </div>

            <div class="px-6 py-4 border-b border-[#f3f1eb]/10 flex items-center justify-between">
              <span class="meta-label text-[#cc9b6a]">Edición Fine Art</span>
              <button
                ref={closeDrawerBtnRef}
                type="button"
                onClick={closeDrawer}
                class="touch-target-48 text-[#c4c1b8] hover:text-[#f3f1eb] cursor-pointer"
                aria-label="Cerrar detalle de obra"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="p-6 space-y-6 flex-1">
              {/* Artwork Archival Mount */}
              <div class="relative archival-mount min-h-[250px]">
                <img
                  src={optimizePhotographyUrl(selected.imageUrl, 1200)}
                  alt={cleanTitle(selected.title)}
                  class="max-h-[340px] w-auto max-w-full object-contain archival-print-shadow"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  class="absolute bottom-3 right-3 px-3.5 min-h-[40px] bg-[#0d0e0d]/85 hover:bg-[#cc9b6a] text-[#f3f1eb] hover:text-[#0d0e0d] text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer"
                >
                  Ampliar ↗
                </button>
              </div>

              <div>
                <h3 class="font-display text-3xl sm:text-4xl">{cleanTitle(selected.title)}</h3>
                <p class="font-display text-2xl sm:text-3xl text-[#cc9b6a] mt-2 tabular-nums">
                  {formatPrice(selected.price * qty, selected.currency)}
                  {qty > 1 && (
                    <span class="text-xs font-sans text-[#99968d] ml-2">
                      ({qty} × {formatPrice(selected.price, selected.currency)})
                    </span>
                  )}
                </p>
              </div>

              {selected.customAttributes?.length > 0 && (
                <dl class="border-t border-[#f3f1eb]/10 divide-y divide-[#f3f1eb]/10">
                  {selected.customAttributes.map((attr, idx) => (
                    <div key={idx} class="py-3 flex items-baseline justify-between gap-4 text-sm">
                      <dt class="text-xs uppercase tracking-[0.12em] text-[#99968d]">{attr.label}</dt>
                      <dd class="font-light text-right">{attr.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {/* Quantity Stepper (44px+ borderless tonal controls) */}
              {!selected.isSoldOut && (
                <div class="flex items-center justify-between bg-[#f3f1eb]/5 px-4 py-2.5">
                  <span class="text-xs uppercase tracking-[0.14em] text-[#c4c1b8]">Cantidad</span>
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={qty <= 1}
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      aria-label="Disminuir cantidad"
                      class="w-11 h-11 bg-[#f3f1eb]/8 hover:bg-[#f3f1eb]/16 disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <span class="text-sm font-medium w-6 text-center tabular-nums">{qty}</span>
                    <button
                      type="button"
                      disabled={qty >= 2}
                      onClick={() => setQty(q => Math.min(2, q + 1))}
                      aria-label="Aumentar cantidad"
                      class="w-11 h-11 bg-[#f3f1eb]/8 hover:bg-[#f3f1eb]/16 disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <p class="text-xs text-[#99968d] leading-relaxed">
                Cada copia se prepara con embalaje de conservación libre de ácido y se coordina retiro en Mar del Plata o envío asegurado a todo el país.
              </p>

              <div class="pt-1">
                <a
                  href={buildWhatsAppLink(selected, qty)}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-accent w-full"
                >
                  <span>{selected.isSoldOut ? 'Consultar disponibilidad por WhatsApp' : 'Comprar por WhatsApp'}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Zoom Lightbox */}
      {zoomOpen && selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada de ${cleanTitle(selected.title)}`}
          onClick={() => setZoomOpen(false)}
          style={{ overscrollBehavior: 'contain' }}
          class="fixed inset-0 z-[10000] bg-[#070807]/98 flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            class="fixed top-5 right-5 w-11 h-11 bg-[#f3f1eb]/10 hover:bg-[#cc9b6a] text-[#f3f1eb] hover:text-[#0d0e0d] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Cerrar ampliación"
          >
            ✕
          </button>
          <img
            src={optimizePhotographyUrl(selected.imageUrl, 2200)}
            alt={cleanTitle(selected.title)}
            onClick={e => e.stopPropagation()}
            class="max-h-[90dvh] max-w-[92vw] object-contain"
          />
        </div>
      )}
    </section>
  );
}

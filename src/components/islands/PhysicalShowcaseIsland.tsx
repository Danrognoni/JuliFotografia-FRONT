import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { PhysicalPhotoItem, PhysicalStoreConfig, PreferenceResponse } from '../../lib/types';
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
  const [checkingOut, setCheckingOut] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const touchStartY = useRef<number | null>(null);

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomOpen) setZoomOpen(false);
        else setSelected(null);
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
  const bgValue = config.backgroundStyle?.value || '#11100f';
  const resolvedColor = bgType === 'color' ? resolveEditorialBg(bgValue, '#11100f') : '#11100f';
  const theme = getContrastTheme(bgType === 'color' ? resolvedColor : '#11100f');

  const sectionStyle = useMemo(() => {
    if (bgType === 'gradient') return { background: bgValue, color: '#f5f5f5' };
    if (bgType === 'image') {
      return {
        backgroundImage: `linear-gradient(to bottom, rgba(11,10,9,0.78), rgba(11,10,9,0.92)), url("${optimizePhotographyUrl(bgValue, 1800)}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#f5f5f5',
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
  const titleWords = rawTitle.split(/\s+/);
  const titleFirst = titleWords.slice(0, 2).join(' ');
  const titleRest = titleWords.slice(2).join(' ');

  const featured = filtered[0] || null;
  const wall = filtered.slice(1);

  const openDrawer = (item: PhysicalPhotoItem) => {
    setSelected(item);
    setQty(1);
    setZoomOpen(false);
  };

  const handleCheckout = async (photo: PhysicalPhotoItem) => {
    if (photo.isSoldOut) return;
    if (photo.mercadoPagoUrl) {
      const safe = photo.mercadoPagoUrl.trim();
      if (/^https?:\/\//i.test(safe)) {
        window.open(safe, '_blank', 'noopener,noreferrer');
        return;
      }
    }
    setCheckingOut(true);
    try {
      const pref = await apiFetch<PreferenceResponse>(
        `/physical-photos/${encodeURIComponent(photo.id)}/preference?quantity=${qty}`,
        { method: 'POST', body: JSON.stringify({}) }
      );
      const url = (pref.initPoint || pref.sandboxInitPoint || '').trim();
      if (!url || !/^https?:\/\//i.test(url)) throw new Error('Mercado Pago no devolvió un enlace de pago válido.');
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo iniciar el pago con Mercado Pago.');
    } finally {
      setCheckingOut(false);
    }
  };

  const buildWhatsAppLink = (photo: PhysicalPhotoItem, quantity: number) => {
    const digits = sanitizeWhatsAppDigits(config.whatsappNumber, '5492281311917');
    const attrs = photo.customAttributes || [];
    const sizeAttr = attrs.find(a => /tama|medida|dimens/i.test(a.label))?.value || 'Estándar';
    const others = attrs
      .filter(a => !/tama|medida|dimens/i.test(a.label))
      .map(a => `${a.label}: ${a.value}`)
      .join(', ');
    const totalStr = formatPrice(photo.price * quantity, photo.currency);
    let msg = `¡Hola! Quiero coordinar la compra de la foto física: "${photo.title}" - Tamaño: ${sizeAttr} - Precio: ${totalStr}`;
    if (quantity > 1) msg += ` (Cantidad: ${quantity} unidades)`;
    if (others) msg += `\nDetalles: [${others}]`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  const handleDelete = async (photo: PhysicalPhotoItem, e: Event) => {
    e.stopPropagation();
    if (!confirm(`¿Eliminar "${photo.title}" de la tienda física?`)) return;
    try {
      await apiFetch(`/physical-photos/${encodeURIComponent(photo.id)}`, { method: 'DELETE' });
      setPhotos(prev => prev.filter(p => p.id !== photo.id));
      toast.success('Obra física eliminada');
    } catch (err: any) {
      toast.error(err?.message || 'Error eliminando la obra');
    }
  };

  const cleanTitle = (t: string) => t.replace(/^["'“”]+|["'“”]+$/g, '');

  return (
    <section
      id="physical-store"
      class="w-full py-24 sm:py-32 lg:py-40 relative overflow-x-clip transition-colors duration-500"
      style={sectionStyle}
    >
      {/* Warm top spotlight on darkroom bg */}
      {!theme.isLight && (
        <div
          class="absolute inset-x-0 top-0 h-80 pointer-events-none"
          style="background: radial-gradient(ellipse at 50% 0%, rgba(200,125,75,0.12) 0%, transparent 70%);"
          aria-hidden="true"
        />
      )}

      <div class="relative z-10 max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        {config.isVisible === false && isAdmin && (
          <div class="mb-8 px-4 py-3 bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex flex-wrap items-center justify-between gap-3">
            <span><strong>Borrador / Oculto al público:</strong> Solo vos podés ver la sección Obras Físicas.</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-toggle-physical-visibility', { detail: true }))}
              class="px-3 py-1.5 bg-amber-400 text-[#0b0a09] font-semibold uppercase tracking-wider cursor-pointer"
            >
              Publicar Sección
            </button>
          </div>
        )}

        {/* Header Bar */}
        <div
          class="flex flex-wrap items-center justify-between gap-4 border-b pb-5 mb-14 sm:mb-20"
          style={{ borderColor: theme.borderColor }}
        >
          <span class="font-mono-meta text-[#c87d4b]">04 / Colección Fine Art · Venta Directa</span>
          <div class="flex items-center gap-4">
            <span class="hidden sm:inline font-mono-meta" style={{ color: theme.textMuted }}>
              Mercado Pago · WhatsApp Directo
            </span>
            {isAdmin && (
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-config', { detail: config }))}
                  class="px-3.5 py-2 bg-white text-neutral-900 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Configurar Tienda
                </button>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-photo', { detail: null }))}
                  class="px-3.5 py-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  + Agregar Obra
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title & Subtitle */}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 sm:mb-16">
          <div class="lg:col-span-7">
            <h2 class="editorial-title" style={{ fontSize: 'var(--text-display)', color: theme.textPrimary }}>
              {titleFirst}
              {titleRest && <span class="italic font-light"> {titleRest}</span>}
            </h2>
          </div>
          <div class="lg:col-span-5 lg:text-right">
            <p class="text-sm sm:text-base font-light leading-relaxed lg:ml-auto max-w-md" style={{ color: theme.textSecondary }}>
              {config.sectionSubtitle}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          class="flex flex-wrap items-center justify-between gap-4 border-y py-4 mb-14 sm:mb-20"
          style={{ borderColor: theme.borderColor }}
        >
          <div class="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setFilter('all')}
              class={`font-mono-meta py-1 border-b transition cursor-pointer ${
                filter === 'all' ? 'border-[#c87d4b] opacity-100' : 'border-transparent opacity-55 hover:opacity-100'
              }`}
            >
              Todas ({visiblePhotos.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('available')}
              class={`font-mono-meta py-1 border-b transition cursor-pointer ${
                filter === 'available' ? 'border-[#c87d4b] opacity-100' : 'border-transparent opacity-55 hover:opacity-100'
              }`}
            >
              Disponibles ({availableCount})
            </button>
          </div>
          <span class="font-mono text-[10px] tracking-[0.16em] uppercase" style={{ color: theme.textMuted }}>
            Embalaje de conservación · Envíos coordinados
          </span>
        </div>

        {filtered.length === 0 ? (
          <div class="py-20 text-center border" style={{ borderColor: theme.borderColor }}>
            <p class="font-display text-2xl italic opacity-65">No hay obras disponibles en esta vista.</p>
          </div>
        ) : (
          <>
            {/* Featured Spotlight */}
            {featured && (
              <div
                onClick={() => openDrawer(featured)}
                data-cursor="ADQUIRIR"
                class="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-20 sm:mb-28 cursor-pointer"
              >
                <div class="lg:col-span-7 relative bg-[#171513] p-6 sm:p-10 lg:p-12 border border-[#f2ede4]/10 flex items-center justify-center min-h-[340px] sm:min-h-[480px]">
                  <img
                    src={optimizePhotographyUrl(featured.imageUrl, 1200)}
                    alt={featured.title}
                    loading="lazy"
                    decoding="async"
                    class="max-h-[460px] w-auto object-contain shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                  {featured.isSoldOut && (
                    <span class="absolute top-4 left-4 px-3 py-1 bg-[#0b0a09]/90 border border-[#f2ede4]/20 font-mono text-[10px] uppercase tracking-[0.16em] text-[#c7bfb3]">
                      Agotada
                    </span>
                  )}
                  {!featured.isActive && isAdmin && (
                    <span class="absolute top-4 left-4 px-3 py-1 bg-amber-400 text-[#0b0a09] font-mono text-[10px] font-bold uppercase">
                      Oculta
                    </span>
                  )}
                  {isAdmin && (
                    <div class="absolute top-4 right-4 flex gap-2" onClick={e => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-photo', { detail: featured }))}
                        class="w-9 h-9 bg-[#0b0a09]/85 hover:bg-[#c87d4b] text-white hover:text-[#0b0a09] flex items-center justify-center cursor-pointer"
                        title="Editar obra"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        onClick={e => handleDelete(featured, e)}
                        class="w-9 h-9 bg-[#0b0a09]/85 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        title="Eliminar obra"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                <div class="lg:col-span-5 space-y-6">
                  <span class="font-mono-meta text-[#c87d4b] block">Obra Destacada · Ed. 01</span>
                  <h3 class="font-display text-3xl sm:text-4xl lg:text-5xl italic font-light leading-tight">
                    {cleanTitle(featured.title)}
                  </h3>

                  {featured.customAttributes?.length > 0 && (
                    <dl class="border-t divide-y" style={{ borderColor: theme.borderColor }}>
                      {featured.customAttributes.map((attr, idx) => (
                        <div key={idx} class="py-3 flex items-baseline justify-between gap-4 text-xs sm:text-sm" style={{ borderColor: theme.borderColor }}>
                          <dt class="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: theme.textMuted }}>
                            {attr.label}
                          </dt>
                          <dd class="font-light text-right">{attr.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div class="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <span class="font-display text-3xl sm:text-4xl font-light">
                      {formatPrice(featured.price, featured.currency)}
                    </span>
                    <span class="inline-flex items-center gap-3 px-6 py-3.5 bg-[#c87d4b] group-hover:bg-[#dfa074] text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.18em] transition">
                      {featured.isSoldOut ? 'Consultar Tirada' : 'Adquirir Obra →'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Staggered 3-Col Print Wall */}
            {wall.length > 0 && (
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 items-start">
                {wall.map((photo, idx) => (
                  <article
                    key={photo.id}
                    onClick={() => openDrawer(photo)}
                    data-cursor="ADQUIRIR"
                    class={`group cursor-pointer space-y-4 ${idx % 3 === 1 ? 'lg:mt-14' : ''}`}
                  >
                    <div class="relative aspect-[4/5] bg-[#171513] p-5 sm:p-7 border border-[#f2ede4]/10 flex items-center justify-center overflow-hidden">
                      <img
                        src={optimizePhotographyUrl(photo.imageUrl, 800)}
                        alt={photo.title}
                        loading="lazy"
                        decoding="async"
                        class="max-h-full max-w-full object-contain shadow-xl transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <span class="absolute bottom-3 left-4 font-mono text-[10px] tracking-[0.16em] text-[#8f877b]">
                        ED. {String(idx + 2).padStart(2, '0')}
                      </span>
                      {photo.isSoldOut && (
                        <span class="absolute top-3 left-3 px-2.5 py-1 bg-[#0b0a09]/90 font-mono text-[9px] uppercase tracking-wider text-[#c7bfb3]">
                          Agotada
                        </span>
                      )}
                      {isAdmin && (
                        <div class="absolute top-3 right-3 flex gap-1.5" onClick={e => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => window.dispatchEvent(new CustomEvent('juli:admin-open-physical-photo', { detail: photo }))}
                            class="w-8 h-8 bg-[#0b0a09]/85 hover:bg-[#c87d4b] text-white hover:text-[#0b0a09] text-xs cursor-pointer"
                          >
                            ✎
                          </button>
                          <button
                            type="button"
                            onClick={e => handleDelete(photo, e)}
                            class="w-8 h-8 bg-[#0b0a09]/85 hover:bg-rose-600 text-white text-xs cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>

                    <div class="space-y-1.5 pt-1 border-t" style={{ borderColor: theme.borderColor }}>
                      <div class="flex items-baseline justify-between gap-3 pt-2">
                        <h3 class="font-display text-2xl font-light group-hover:italic transition">
                          {cleanTitle(photo.title)}
                        </h3>
                        <span class="font-mono text-xs text-[#c87d4b] shrink-0">
                          {formatPrice(photo.price, photo.currency)}
                        </span>
                      </div>
                      {photo.customAttributes?.length > 0 && (
                        <p class="text-xs font-light truncate" style={{ color: theme.textMuted }}>
                          {photo.customAttributes.slice(0, 2).map(a => a.value).join(' · ')}
                        </p>
                      )}
                      <span class="inline-block font-mono text-[10px] uppercase tracking-[0.16em] opacity-70 group-hover:opacity-100 group-hover:text-[#c87d4b] pt-1 transition">
                        Ver obra &amp; adquirir →
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Acquisition Detail Drawer */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          data-lenis-prevent
          onClick={() => setSelected(null)}
          class="fixed inset-0 z-[9990] bg-black/75 backdrop-blur-sm flex items-end md:items-stretch md:justify-end"
        >
          <div
            onClick={e => e.stopPropagation()}
            onTouchStart={e => { touchStartY.current = e.touches[0].clientY; }}
            onTouchEnd={e => {
              if (touchStartY.current != null && e.changedTouches[0].clientY - touchStartY.current > 80) {
                setSelected(null);
              }
              touchStartY.current = null;
            }}
            class="w-full md:max-w-[540px] max-h-[92svh] md:max-h-full bg-[#11100f] text-[#f2ede4] border-t md:border-t-0 md:border-l border-[#f2ede4]/15 overflow-y-auto flex flex-col"
          >
            {/* Mobile Drag Handle */}
            <div class="md:hidden flex justify-center pt-3 pb-1">
              <span class="w-10 h-1 rounded-full bg-[#f2ede4]/25" />
            </div>

            <div class="px-6 py-4 border-b border-[#f2ede4]/12 flex items-center justify-between">
              <span class="font-mono-meta text-[#c87d4b]">Edición Fine Art</span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                class="touch-target-48 text-[#c7bfb3] hover:text-white cursor-pointer"
                aria-label="Cerrar detalle"
              >
                ✕
              </button>
            </div>

            <div class="p-6 space-y-6 flex-1">
              {/* Artwork Mount */}
              <div class="relative bg-[#171513] p-6 border border-[#f2ede4]/10 flex items-center justify-center min-h-[260px]">
                <img
                  src={optimizePhotographyUrl(selected.imageUrl, 1200)}
                  alt={selected.title}
                  class="max-h-[340px] w-auto object-contain shadow-xl"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  class="absolute bottom-3 right-3 px-3 py-1.5 bg-[#0b0a09]/85 hover:bg-[#c87d4b] text-[#f2ede4] hover:text-[#0b0a09] font-mono text-[10px] uppercase tracking-[0.14em] transition cursor-pointer"
                >
                  Ampliar ↗
                </button>
              </div>

              <div>
                <h3 class="font-display text-3xl sm:text-4xl italic font-light">{cleanTitle(selected.title)}</h3>
                <p class="font-display text-2xl sm:text-3xl text-[#c87d4b] mt-2">
                  {formatPrice(selected.price * qty, selected.currency)}
                  {qty > 1 && (
                    <span class="text-xs font-mono text-[#8f877b] ml-2">
                      ({qty} × {formatPrice(selected.price, selected.currency)})
                    </span>
                  )}
                </p>
              </div>

              {/* Technical Specs */}
              {selected.customAttributes?.length > 0 && (
                <dl class="border-t border-[#f2ede4]/12 divide-y divide-[#f2ede4]/12">
                  {selected.customAttributes.map((attr, idx) => (
                    <div key={idx} class="py-3 flex items-baseline justify-between gap-4 text-xs sm:text-sm">
                      <dt class="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8f877b]">{attr.label}</dt>
                      <dd class="font-light text-right">{attr.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {/* Quantity Stepper (1-2) */}
              {!selected.isSoldOut && (
                <div class="flex items-center justify-between border border-[#f2ede4]/15 px-4 py-3">
                  <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c7bfb3]">Cantidad</span>
                  <div class="flex items-center gap-4">
                    <button
                      type="button"
                      disabled={qty <= 1}
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      class="w-8 h-8 border border-[#f2ede4]/25 disabled:opacity-30 cursor-pointer"
                    >
                      −
                    </button>
                    <span class="font-mono text-sm w-4 text-center">{qty}</span>
                    <button
                      type="button"
                      disabled={qty >= 2}
                      onClick={() => setQty(q => Math.min(2, q + 1))}
                      class="w-8 h-8 border border-[#f2ede4]/25 disabled:opacity-30 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <p class="text-xs text-[#8f877b] leading-relaxed">
                Cada obra se embala con protección libre de ácido y se coordina entrega en Mar del Plata o envío asegurado a todo el país.
              </p>

              {/* CTAs */}
              <div class="space-y-3 pt-2">
                {!selected.isSoldOut && (
                  <button
                    type="button"
                    disabled={checkingOut}
                    onClick={() => handleCheckout(selected)}
                    class="w-full py-4 bg-[#c87d4b] hover:bg-[#dfa074] disabled:opacity-50 text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.18em] transition cursor-pointer"
                  >
                    {checkingOut ? 'Conectando con Mercado Pago...' : 'Pagar con Mercado Pago →'}
                  </button>
                )}

                <a
                  href={buildWhatsAppLink(selected, qty)}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full py-4 border border-[#f2ede4]/25 hover:border-[#c87d4b] hover:text-[#c87d4b] text-xs font-medium uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition"
                >
                  <span>{selected.isSoldOut ? 'Consultar disponibilidad por WhatsApp ↗' : 'Coordinar por WhatsApp ↗'}</span>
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
          onClick={() => setZoomOpen(false)}
          class="fixed inset-0 z-[10000] bg-[#060505]/98 flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            class="fixed top-5 right-5 w-11 h-11 bg-[#141210] border border-[#f2ede4]/20 text-[#f2ede4] cursor-pointer"
            aria-label="Cerrar ampliación"
          >
            ✕
          </button>
          <img
            src={optimizePhotographyUrl(selected.imageUrl, 2200)}
            alt={selected.title}
            onClick={e => e.stopPropagation()}
            class="max-h-[90vh] max-w-[92vw] object-contain"
          />
        </div>
      )}
    </section>
  );
}

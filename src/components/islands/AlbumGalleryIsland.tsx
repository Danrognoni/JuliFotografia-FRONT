import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import type { Album, AlbumPhoto } from '../../lib/types';
import { getContrastTheme, optimizePhotographyUrl, resolveEditorialBg } from '../../lib/color-contrast';
import { isAdminAuthenticated, onAuthChange } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { toast } from '../../lib/toast';
import { startSmoothScroll, stopSmoothScroll } from '../../lib/motion';

interface Props {
  initialAlbum: Album;
  prevAlbum: { id: string; title: string } | null;
  nextAlbum: { id: string; title: string } | null;
}

interface AdminCanvasProps {
  album: Album;
  onAlbumUpdated: (updated: Album) => void;
  canvasMode: boolean;
  setCanvasMode: (v: boolean) => void;
}

type BookSpread =
  | { type: 'wide'; photo: AlbumPhoto; idx: number }
  | { type: 'diptych'; items: Array<{ photo: AlbumPhoto; idx: number }> }
  | { type: 'solo'; photo: AlbumPhoto; idx: number; align: 'left' | 'right' };

function isWidePhoto(p: AlbumPhoto): boolean {
  if (p.width && p.height && p.width > 0 && p.height > 0) {
    return p.width > p.height * 1.08;
  }
  return p.orientation === 'landscape';
}

function buildPhotobookSpreads(photos: AlbumPhoto[]): BookSpread[] {
  const spreads: BookSpread[] = [];
  let i = 0;
  let soloFlip = false;

  while (i < photos.length) {
    const cur = photos[i];
    if (isWidePhoto(cur)) {
      spreads.push({ type: 'wide', photo: cur, idx: i });
      i += 1;
      continue;
    }
    const next = photos[i + 1];
    if (next && !isWidePhoto(next)) {
      spreads.push({
        type: 'diptych',
        items: [
          { photo: cur, idx: i },
          { photo: next, idx: i + 1 },
        ],
      });
      i += 2;
      continue;
    }
    spreads.push({ type: 'solo', photo: cur, idx: i, align: soloFlip ? 'right' : 'left' });
    soloFlip = !soloFlip;
    i += 1;
  }
  return spreads;
}

function getAspectRatioStyle(p: AlbumPhoto): string | undefined {
  if (p.width && p.height && p.width > 0 && p.height > 0) {
    return `${p.width} / ${p.height}`;
  }
  return isWidePhoto(p) ? '3 / 2' : '3 / 4';
}

export default function AlbumGalleryIsland({ initialAlbum, prevAlbum, nextAlbum }: Props) {
  const [album, setAlbum] = useState<Album>(initialAlbum);
  const [viewMode, setViewMode] = useState<'book' | 'sheet'>('book');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [canvasMode, setCanvasMode] = useState(false);
  const [AdminCanvasComp, setAdminCanvasComp] = useState<ComponentType<AdminCanvasProps> | null>(null);

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const lastTap = useRef<number>(0);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const photos = album.photos || [];
  const spreads = buildPhotobookSpreads(photos);

  const isDarkDefault = album.id === 'moda' || album.id === 'mirada-libre';
  const resolvedBg = resolveEditorialBg(album.backgroundColor, isDarkDefault ? '#0d0e0d' : '#f4f2ec');
  const theme = getContrastTheme(resolvedBg);

  useEffect(() => {
    const check = (admin: boolean) => {
      setIsAdmin(admin);
      if (admin && !AdminCanvasComp) {
        import('./AlbumAdminCanvas').then(m => setAdminCanvasComp(() => m.default));
      }
    };
    check(isAdminAuthenticated());
    return onAuthChange(check);
  }, [AdminCanvasComp]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    document.body.style.overflow = 'hidden';
    stopSmoothScroll();
    window.setTimeout(() => closeBtnRef.current?.focus(), 30);

    const preload = (idx: number) => {
      const target = photos[(idx + photos.length) % photos.length];
      if (target) {
        const img = new Image();
        img.src = optimizePhotographyUrl(target.imageUrl, 2200);
      }
    };
    if (photos.length > 1) {
      preload(lightboxIdx + 1);
      preload(lightboxIdx - 1);
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setZoomed(false);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        setLightboxIdx(i => (i === null ? null : (i + 1) % photos.length));
        setZoomed(false);
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        setLightboxIdx(i => (i === null ? null : (i - 1 + photos.length) % photos.length));
        setZoomed(false);
      } else if (e.key === 'Home' && photos.length > 0) {
        setLightboxIdx(0);
        setZoomed(false);
      } else if (e.key === 'End' && photos.length > 0) {
        setLightboxIdx(photos.length - 1);
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      startSmoothScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, photos.length]);

  const handleDeletePhoto = async (photo: AlbumPhoto, e?: Event) => {
    e?.stopPropagation();
    if (!confirm('¿Eliminar esta fotografía del álbum?')) return;
    try {
      await apiFetch(`/albums/${encodeURIComponent(album.id)}/photos/${encodeURIComponent(photo.id)}`, {
        method: 'DELETE',
      });
      setAlbum(prev => ({
        ...prev,
        photos: (prev.photos || []).filter(p => p.id !== photo.id),
      }));
      if (lightboxIdx !== null) setLightboxIdx(null);
      toast.success('Fotografía eliminada');
    } catch (err: any) {
      toast.error(err?.message || 'Error eliminando fotografía');
    }
  };

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;
  const albumTitle = album.title || album.name;

  return (
    <div
      class="min-h-screen transition-colors duration-500"
      style={{ backgroundColor: resolvedBg, color: theme.textPrimary }}
    >
      {/* Minimal Sticky Monograph Header */}
      <header
        class="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{
          backgroundColor: theme.isLight ? 'rgba(244,242,236,0.92)' : 'rgba(13,14,13,0.92)',
          borderColor: theme.borderColor,
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div class="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 h-16 sm:h-[74px] flex items-center justify-between gap-3">
          <a href="/" translate={false} class="font-display text-lg sm:text-[1.4rem] inline-flex items-baseline gap-2 min-h-[44px] py-2 whitespace-nowrap">
            <span>Julieta Marateo</span>
          </a>

          <div class="flex items-center gap-4 sm:gap-6 shrink-0">
            <nav aria-label="Navegación de archivo" class="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.14em] opacity-80">
              <a href="/#home" class="editorial-link py-2 hover:opacity-100">Inicio</a>
              <a href="/#portfolio" class="editorial-link py-2 hover:opacity-100">Portfolio</a>
              <a href="/#physical-store" class="editorial-link py-2 hover:opacity-100">Obras Físicas</a>
              <a href="/#contact" class="editorial-link py-2 hover:opacity-100">Contacto</a>
            </nav>
            <a
              href="/#portfolio"
              class={`${theme.isLight ? 'btn-tonal-light' : 'btn-tonal-dark'} !py-2 !px-3.5 whitespace-nowrap`}
            >
              ← Portfolio
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" class="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-20 lg:py-24">
        {/* Monograph Title Spread */}
        <div
          class="border-b pb-10 sm:pb-14 mb-12 sm:mb-20 space-y-6"
          style={{ borderColor: theme.borderColor }}
        >
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div class="lg:col-span-7 space-y-3">
              <h1
                class="editorial-title"
                style={{ fontSize: 'var(--text-monumental)', color: theme.textPrimary }}
              >
                {albumTitle}
              </h1>
              {album.subtitle && (
                <p class="text-sm uppercase tracking-[0.14em]" style={{ color: theme.accent }}>
                  {album.subtitle}
                </p>
              )}
            </div>

            <div class="lg:col-span-5 flex flex-col lg:items-end gap-5">
              {album.description && (
                <p class="text-base font-light leading-relaxed lg:text-right max-w-[46ch]" style={{ color: theme.textSecondary }}>
                  {album.description}
                </p>
              )}

              <div class="flex flex-wrap items-center gap-4">
                <span class="meta-label tabular-nums" style={{ color: theme.textMuted }}>
                  {photos.length} fotografías
                </span>

                {!canvasMode && photos.length > 0 && (
                  <div
                    class="inline-flex items-center p-1"
                    style={{ backgroundColor: theme.surfaceTonal }}
                    role="tablist"
                    aria-label="Modo de visualización de la serie"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'book'}
                      onClick={() => setViewMode('book')}
                      class={`min-h-[40px] px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors duration-200 cursor-pointer ${
                        viewMode === 'book'
                          ? theme.isLight
                            ? 'bg-[#141514] text-[#f4f2ec]'
                            : 'bg-[#f3f1eb] text-[#0d0e0d]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Libro
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'sheet'}
                      onClick={() => setViewMode('sheet')}
                      class={`min-h-[40px] px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors duration-200 cursor-pointer ${
                        viewMode === 'sheet'
                          ? theme.isLight
                            ? 'bg-[#141514] text-[#f4f2ec]'
                            : 'bg-[#f3f1eb] text-[#0d0e0d]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      Contacto
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {isAdmin && AdminCanvasComp && (
            <div class="pt-4">
              <AdminCanvasComp
                album={album}
                onAlbumUpdated={setAlbum}
                canvasMode={canvasMode}
                setCanvasMode={setCanvasMode}
              />
            </div>
          )}
        </div>

        {/* Public Digital Photobook / Contact Sheet */}
        {!canvasMode && (
          photos.length === 0 ? (
            <div class="py-24 text-center border-y" style={{ borderColor: theme.borderColor }}>
              <p class="font-display text-2xl italic opacity-65">Esta serie todavía no tiene fotografías cargadas.</p>
            </div>
          ) : viewMode === 'book' ? (
            <div class="space-y-14 sm:space-y-24">
              {spreads.map((spread, sIdx) => {
                if (spread.type === 'wide') {
                  const p = spread.photo;
                  return (
                    <figure key={p.id} class="max-w-[1260px] mx-auto">
                      <div class="relative">
                        <button
                          type="button"
                          onClick={() => { setLightboxIdx(spread.idx); setZoomed(false); }}
                          aria-label={`Ampliar fotografía ${spread.idx + 1} de ${albumTitle}`}
                          class="group block w-full photo-plate text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#cc9b6a] focus-visible:outline-offset-4"
                          style={{ aspectRatio: getAspectRatioStyle(p) }}
                        >
                          <img
                            src={optimizePhotographyUrl(p.imageUrl, 1600)}
                            alt={p.caption || `${albumTitle} — lámina ${spread.idx + 1}`}
                            loading={sIdx === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            class="w-full h-full object-cover"
                          />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={e => handleDeletePhoto(p, e)}
                            class="absolute top-3 right-3 w-10 h-10 bg-[#0d0e0d]/85 hover:bg-rose-600 text-white text-xs cursor-pointer"
                            aria-label="Eliminar fotografía"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <figcaption
                        class="mt-3 flex items-center justify-between gap-4 text-xs uppercase tracking-[0.12em] tabular-nums"
                        style={{ color: theme.textMuted }}
                      >
                        <span>Lámina {String(spread.idx + 1).padStart(2, '0')}</span>
                        {p.caption && <span class="truncate">{p.caption}</span>}
                      </figcaption>
                    </figure>
                  );
                }

                if (spread.type === 'diptych') {
                  return (
                    <div key={`dip-${sIdx}`} class="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
                      {spread.items.map(({ photo: p, idx }, dIdx) => (
                        <figure
                          key={p.id}
                          class={dIdx === 0 ? 'md:col-span-6' : 'md:col-span-6 md:mt-12 lg:mt-16'}
                        >
                          <div class="relative">
                            <button
                              type="button"
                              onClick={() => { setLightboxIdx(idx); setZoomed(false); }}
                              aria-label={`Ampliar fotografía ${idx + 1} de ${albumTitle}`}
                              class="group block w-full photo-plate text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#cc9b6a] focus-visible:outline-offset-4"
                              style={{ aspectRatio: getAspectRatioStyle(p) }}
                            >
                              <img
                                src={optimizePhotographyUrl(p.imageUrl, 1100)}
                                alt={p.caption || `${albumTitle} — lámina ${idx + 1}`}
                                loading={sIdx === 0 ? 'eager' : 'lazy'}
                                decoding="async"
                                class="w-full h-full object-cover"
                              />
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={e => handleDeletePhoto(p, e)}
                                class="absolute top-3 right-3 w-10 h-10 bg-[#0d0e0d]/85 hover:bg-rose-600 text-white text-xs cursor-pointer"
                                aria-label="Eliminar fotografía"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                          <figcaption
                            class="mt-3 flex items-center justify-between gap-4 text-xs uppercase tracking-[0.12em] tabular-nums"
                            style={{ color: theme.textMuted }}
                          >
                            <span>Lámina {String(idx + 1).padStart(2, '0')}</span>
                            {p.caption && <span class="truncate">{p.caption}</span>}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  );
                }

                const p = spread.photo;
                return (
                  <div key={p.id} class="grid grid-cols-1 md:grid-cols-12">
                    <figure class={spread.align === 'left' ? 'md:col-span-7 md:col-start-2' : 'md:col-span-7 md:col-start-5'}>
                      <div class="relative">
                        <button
                          type="button"
                          onClick={() => { setLightboxIdx(spread.idx); setZoomed(false); }}
                          aria-label={`Ampliar fotografía ${spread.idx + 1} de ${albumTitle}`}
                          class="group block w-full photo-plate text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#cc9b6a] focus-visible:outline-offset-4"
                          style={{ aspectRatio: getAspectRatioStyle(p) }}
                        >
                          <img
                            src={optimizePhotographyUrl(p.imageUrl, 1200)}
                            alt={p.caption || `${albumTitle} — lámina ${spread.idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            class="w-full h-full object-cover"
                          />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={e => handleDeletePhoto(p, e)}
                            class="absolute top-3 right-3 w-10 h-10 bg-[#0d0e0d]/85 hover:bg-rose-600 text-white text-xs cursor-pointer"
                            aria-label="Eliminar fotografía"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <figcaption
                        class="mt-3 flex items-center justify-between gap-4 text-xs uppercase tracking-[0.12em] tabular-nums"
                        style={{ color: theme.textMuted }}
                      >
                        <span>Lámina {String(spread.idx + 1).padStart(2, '0')}</span>
                        {p.caption && <span class="truncate">{p.caption}</span>}
                      </figcaption>
                    </figure>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Contact Sheet View */
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {photos.map((photo, idx) => (
                <figure key={photo.id} class="relative">
                  <button
                    type="button"
                    onClick={() => { setLightboxIdx(idx); setZoomed(false); }}
                    aria-label={`Ampliar lámina ${idx + 1}`}
                    class="group block w-full photo-plate aspect-[4/5] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#cc9b6a] focus-visible:outline-offset-4"
                  >
                    <img
                      src={optimizePhotographyUrl(photo.imageUrl, 640)}
                      alt={photo.caption || `${albumTitle} — lámina ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-cover"
                    />
                  </button>
                  <figcaption class="mt-2 text-[11px] uppercase tracking-[0.12em] tabular-nums" style={{ color: theme.textMuted }}>
                    {String(idx + 1).padStart(2, '0')}
                  </figcaption>
                </figure>
              ))}
            </div>
          )
        )}

        {/* Prev / Next Series Navigation */}
        {(prevAlbum || nextAlbum) && (
          <nav
            aria-label="Navegación entre series"
            class="mt-20 sm:mt-28 pt-10 border-t grid grid-cols-1 sm:grid-cols-2 gap-8"
            style={{ borderColor: theme.borderColor }}
          >
            {prevAlbum ? (
              <a href={`/album/${encodeURIComponent(prevAlbum.id)}`} class="group space-y-1.5 py-2">
                <span class="meta-label" style={{ color: theme.textMuted }}>← Serie anterior</span>
                <p class="font-display text-3xl sm:text-4xl group-hover:italic">
                  {prevAlbum.title}
                </p>
              </a>
            ) : <div />}

            {nextAlbum && (
              <a href={`/album/${encodeURIComponent(nextAlbum.id)}`} class="group space-y-1.5 py-2 sm:text-right">
                <span class="meta-label" style={{ color: theme.accent }}>Siguiente serie →</span>
                <p class="font-display text-3xl sm:text-4xl group-hover:italic">
                  {nextAlbum.title}
                </p>
              </a>
            )}
          </nav>
        )}
      </main>

      {/* Museum Darkroom Lightbox with Filmstrip */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Visor fotográfico — ${albumTitle}`}
          onClick={() => { setLightboxIdx(null); setZoomed(false); }}
          onTouchStart={e => {
            touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={e => {
            if (!touchStart.current) return;
            const dx = e.changedTouches[0].clientX - touchStart.current.x;
            const dy = e.changedTouches[0].clientY - touchStart.current.y;
            touchStart.current = null;
            if (dy > 90 && Math.abs(dx) < 70) {
              setLightboxIdx(null);
              setZoomed(false);
              return;
            }
            if (Math.abs(dx) > 50 && photos.length > 1) {
              setLightboxIdx(i => (i === null ? null : dx < 0 ? (i + 1) % photos.length : (i - 1 + photos.length) % photos.length));
              setZoomed(false);
            }
          }}
          style={{ overscrollBehavior: 'contain' }}
          class="fixed inset-0 z-[9995] bg-[#070807]/98 text-[#f3f1eb] flex flex-col justify-between p-4 sm:p-6"
        >
          {/* Top Bar */}
          <div class="flex items-center justify-between gap-4 z-10" onClick={e => e.stopPropagation()}>
            <div class="flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-[#c4c1b8] tabular-nums">
              <span>{String(lightboxIdx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
              <span class="hidden sm:inline text-[#99968d]">· {albumTitle}</span>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed(z => !z)}
                class="btn-tonal-dark !py-2 !px-3.5 cursor-pointer"
              >
                {zoomed ? '1× Ajustar' : '2× Zoom'}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={e => handleDeletePhoto(activePhoto, e)}
                  class="min-h-[44px] px-3.5 bg-rose-600/85 hover:bg-rose-600 text-xs uppercase tracking-wider cursor-pointer"
                >
                  Eliminar
                </button>
              )}
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => { setLightboxIdx(null); setZoomed(false); }}
                class="touch-target-48 bg-[#f3f1eb]/10 hover:bg-[#cc9b6a] hover:text-[#0d0e0d] transition-colors cursor-pointer"
                aria-label="Cerrar visor"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Center Photo */}
          <div class="flex-1 flex items-center justify-center overflow-auto my-3 relative">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  setLightboxIdx(i => (i === null ? null : (i - 1 + photos.length) % photos.length));
                  setZoomed(false);
                }}
                aria-label="Fotografía anterior"
                class="hidden sm:flex fixed left-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#f3f1eb]/10 hover:bg-[#cc9b6a] hover:text-[#0d0e0d] items-center justify-center transition-colors cursor-pointer z-20"
              >
                ←
              </button>
            )}

            <img
              src={optimizePhotographyUrl(activePhoto.imageUrl, 2200)}
              alt={activePhoto.caption || `${albumTitle} — lámina ${lightboxIdx + 1}`}
              onClick={e => {
                e.stopPropagation();
                const now = Date.now();
                if (now - lastTap.current < 300) setZoomed(z => !z);
                lastTap.current = now;
              }}
              class={`transition-transform duration-300 select-none ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'max-h-[74dvh] max-w-[90vw] object-contain cursor-zoom-in'
              }`}
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  setLightboxIdx(i => (i === null ? null : (i + 1) % photos.length));
                  setZoomed(false);
                }}
                aria-label="Fotografía siguiente"
                class="hidden sm:flex fixed right-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#f3f1eb]/10 hover:bg-[#cc9b6a] hover:text-[#0d0e0d] items-center justify-center transition-colors cursor-pointer z-20"
              >
                →
              </button>
            )}
          </div>

          {/* Bottom Caption + Quick Filmstrip */}
          <div class="space-y-3 z-10" onClick={e => e.stopPropagation()}>
            {activePhoto.caption && (
              <p class="text-center text-xs tracking-[0.1em] text-[#c4c1b8]">
                {activePhoto.caption}
              </p>
            )}
            {photos.length > 1 && (
              <div class="contact-strip flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1">
                {photos.map((thumbPhoto, tIdx) => (
                  <button
                    key={thumbPhoto.id}
                    type="button"
                    onClick={() => { setLightboxIdx(tIdx); setZoomed(false); }}
                    aria-label={`Ir a lámina ${tIdx + 1}`}
                    aria-current={tIdx === lightboxIdx ? 'true' : undefined}
                    class={`shrink-0 w-12 h-12 overflow-hidden transition-opacity duration-200 cursor-pointer ${
                      tIdx === lightboxIdx ? 'opacity-100 ring-2 ring-[#cc9b6a]' : 'opacity-45 hover:opacity-85'
                    }`}
                  >
                    <img
                      src={optimizePhotographyUrl(thumbPhoto.imageUrl, 160)}
                      alt=""
                      class="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

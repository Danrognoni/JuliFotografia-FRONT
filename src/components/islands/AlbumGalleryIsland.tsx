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

export default function AlbumGalleryIsland({ initialAlbum, prevAlbum, nextAlbum }: Props) {
  const [album, setAlbum] = useState<Album>(initialAlbum);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [canvasMode, setCanvasMode] = useState(false);
  const [AdminCanvasComp, setAdminCanvasComp] = useState<ComponentType<AdminCanvasProps> | null>(null);

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const lastTap = useRef<number>(0);

  const photos = album.photos || [];

  const isDarkDefault = album.id === 'moda' || album.id === 'mirada-libre';
  const resolvedBg = resolveEditorialBg(album.backgroundColor, isDarkDefault ? '#0e0d0c' : '#f2ede4');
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

  // Lightbox keyboard + scroll lock + adjacent image preloading
  useEffect(() => {
    if (lightboxIdx === null) return;
    document.body.style.overflow = 'hidden';
    stopSmoothScroll();

    // Preload adjacent high-res images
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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      startSmoothScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, photos.length]);

  const isWidePhoto = (p: AlbumPhoto, idx: number) => {
    if (p.orientation === 'landscape') return true;
    if (p.width && p.height && p.width > p.height * 1.15) return true;
    return idx === 0 && p.orientation !== 'portrait';
  };

  const getPhotoGridClasses = (p: AlbumPhoto, idx: number) => {
    if (isWidePhoto(p, idx)) {
      if (idx === 0) return 'md:col-span-10 md:col-start-2';
      return idx % 2 === 0 ? 'md:col-span-8' : 'md:col-span-8 md:col-start-5';
    }
    switch (idx % 4) {
      case 1:
        return 'md:col-span-5 md:col-start-2 md:mt-6';
      case 2:
        return 'md:col-span-5 md:col-start-8 md:mt-20';
      case 3:
        return 'md:col-span-6 md:col-start-4';
      default:
        return 'md:col-span-5 md:col-start-1';
    }
  };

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
      if (lightboxIdx !== null) {
        setLightboxIdx(null);
      }
      toast.success('Fotografía eliminada');
    } catch (err: any) {
      toast.error(err?.message || 'Error eliminando fotografía');
    }
  };

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  return (
    <div
      class="min-h-screen transition-colors duration-500"
      style={{ backgroundColor: resolvedBg, color: theme.textPrimary }}
    >
      {/* Minimal Sticky Album Header */}
      <header
        class="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{
          backgroundColor: theme.isLight ? 'rgba(242,237,228,0.9)' : 'rgba(14,13,12,0.9)',
          borderColor: theme.borderColor,
        }}
      >
        <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 h-18 flex items-center justify-between gap-4">
          <a href="/" class="font-display text-lg sm:text-xl flex items-center gap-2.5">
            <span>Julieta Marateo</span>
            <span class="font-mono text-[10px] uppercase tracking-[0.16em] opacity-55">/ Archivo</span>
          </a>

          <div class="flex items-center gap-6">
            <nav class="hidden md:flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] opacity-75">
              <a href="/#home" class="hover:opacity-100">Inicio</a>
              <a href="/#portfolio" class="hover:opacity-100">Portfolio</a>
              <a href="/#contact" class="hover:opacity-100">Contacto</a>
            </nav>
            <a
              href="/#portfolio"
              class="inline-flex items-center gap-2 px-4 py-2 border font-mono text-[10px] uppercase tracking-[0.16em] hover:border-[#c87d4b] hover:text-[#c87d4b] transition"
              style={{ borderColor: theme.borderColor }}
            >
              ← Portfolio
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
        {/* Monograph Header */}
        <div class="border-b pb-10 sm:pb-14 mb-14 sm:mb-20 space-y-6" style={{ borderColor: theme.borderColor }}>
          <div class="flex flex-wrap items-center justify-between gap-4">
            <span class="font-mono-meta text-[#c87d4b]">
              Serie Fotográfica {album.subtitle ? `· ${album.subtitle}` : ''}
            </span>
            <span class="font-mono-meta" style={{ color: theme.textMuted }}>
              {photos.length} Fotografías
            </span>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <h1
              class="lg:col-span-8 editorial-title"
              style={{ fontSize: 'clamp(2.1rem, 7vw, 7rem)', color: theme.textPrimary }}
            >
              {album.title || album.name}
            </h1>
            {album.description && (
              <p class="lg:col-span-4 text-sm sm:text-base font-light leading-relaxed lg:text-right" style={{ color: theme.textSecondary }}>
                {album.description}
              </p>
            )}
          </div>

          {/* Admin Toolbar & Canvas Editor (lazy-loaded ONLY for admin) */}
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

        {/* Public Digital Photo Book Gallery */}
        {!canvasMode && (
          photos.length === 0 ? (
            <div class="py-24 text-center border" style={{ borderColor: theme.borderColor }}>
              <p class="font-display text-2xl italic opacity-60">Esta serie todavía no tiene fotografías cargadas.</p>
            </div>
          ) : (
            <div class="grid grid-cols-1 md:grid-cols-12 gap-y-14 sm:gap-y-20 md:gap-x-8 items-start">
              {photos.map((photo, idx) => (
                <figure
                  key={photo.id}
                  onClick={() => { setLightboxIdx(idx); setZoomed(false); }}
                  data-cursor="AMPLIAR"
                  class={`group relative cursor-pointer ${getPhotoGridClasses(photo, idx)}`}
                >
                  <div class="relative overflow-hidden bg-[#171513]">
                    <img
                      src={optimizePhotographyUrl(photo.imageUrl, isWidePhoto(photo, idx) ? 1400 : 1000)}
                      alt={photo.caption || `${album.title || album.name} — Fig. ${idx + 1}`}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      class="w-full h-auto block transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                    />
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={e => handleDeletePhoto(photo, e)}
                        class="absolute top-3 right-3 w-9 h-9 bg-[#0b0a09]/85 hover:bg-rose-600 text-white text-xs opacity-90 sm:opacity-0 group-hover:opacity-100 transition cursor-pointer"
                        title="Eliminar fotografía"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <figcaption
                    class="mt-3 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em] uppercase"
                    style={{ color: theme.textMuted }}
                  >
                    <span>FIG. {String(idx + 1).padStart(2, '0')}</span>
                    {photo.caption && <span class="truncate">{photo.caption}</span>}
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
            class="mt-24 sm:mt-32 pt-10 border-t grid grid-cols-1 sm:grid-cols-2 gap-8"
            style={{ borderColor: theme.borderColor }}
          >
            {prevAlbum ? (
              <a href={`/album/${encodeURIComponent(prevAlbum.id)}`} class="group space-y-2">
                <span class="font-mono-meta" style={{ color: theme.textMuted }}>← Serie Anterior</span>
                <p class="font-display text-3xl sm:text-4xl font-light group-hover:italic transition">
                  {prevAlbum.title}
                </p>
              </a>
            ) : <div />}

            {nextAlbum && (
              <a href={`/album/${encodeURIComponent(nextAlbum.id)}`} class="group space-y-2 sm:text-right">
                <span class="font-mono-meta text-[#c87d4b]">Siguiente Serie →</span>
                <p class="font-display text-3xl sm:text-4xl font-light group-hover:italic transition">
                  {nextAlbum.title}
                </p>
              </a>
            )}
          </nav>
        )}
      </main>

      {/* Museum Darkroom Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visor fotográfico"
          data-lenis-prevent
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
          class="fixed inset-0 z-[9995] bg-[#060505]/98 text-[#f2ede4] flex flex-col justify-between p-4 sm:p-8"
        >
          {/* Top Bar */}
          <div class="flex items-center justify-between gap-4 z-10" onClick={e => e.stopPropagation()}>
            <span class="font-mono text-xs tracking-[0.16em] text-[#c7bfb3]">
              {String(lightboxIdx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
            <div class="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setZoomed(z => !z)}
                class="px-3.5 py-2 border border-[#f2ede4]/20 hover:border-[#c87d4b] font-mono text-[10px] uppercase tracking-wider cursor-pointer"
              >
                {zoomed ? '1× Ajustar' : '2× Zoom'}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={e => handleDeletePhoto(activePhoto, e)}
                  class="px-3.5 py-2 bg-rose-600/80 hover:bg-rose-600 font-mono text-[10px] uppercase tracking-wider cursor-pointer"
                >
                  Eliminar
                </button>
              )}
              <button
                type="button"
                onClick={() => { setLightboxIdx(null); setZoomed(false); }}
                class="w-10 h-10 border border-[#f2ede4]/20 hover:border-[#c87d4b] cursor-pointer"
                aria-label="Cerrar visor"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Center Photo */}
          <div class="flex-1 flex items-center justify-center overflow-auto my-4 relative">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  setLightboxIdx(i => (i === null ? null : (i - 1 + photos.length) % photos.length));
                  setZoomed(false);
                }}
                aria-label="Foto anterior"
                class="hidden sm:flex fixed left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-[#f2ede4]/20 hover:border-[#c87d4b] hover:bg-[#c87d4b] hover:text-[#0b0a09] items-center justify-center transition cursor-pointer z-20"
              >
                ←
              </button>
            )}

            <img
              src={optimizePhotographyUrl(activePhoto.imageUrl, 2200)}
              alt={activePhoto.caption || album.title || album.name}
              onClick={e => {
                e.stopPropagation();
                const now = Date.now();
                if (now - lastTap.current < 300) setZoomed(z => !z);
                lastTap.current = now;
              }}
              class={`transition-transform duration-300 select-none ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'max-h-[80vh] max-w-[90vw] object-contain cursor-zoom-in'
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
                aria-label="Foto siguiente"
                class="hidden sm:flex fixed right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-[#f2ede4]/20 hover:border-[#c87d4b] hover:bg-[#c87d4b] hover:text-[#0b0a09] items-center justify-center transition cursor-pointer z-20"
              >
                →
              </button>
            )}
          </div>

          {/* Caption Footer */}
          <div class="text-center font-mono text-[11px] tracking-[0.14em] text-[#8f877b]" onClick={e => e.stopPropagation()}>
            {activePhoto.caption || `${album.title || album.name} · FIG. ${String(lightboxIdx + 1).padStart(2, '0')}`}
          </div>
        </div>
      )}
    </div>
  );
}

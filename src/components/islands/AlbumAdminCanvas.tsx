import { useRef, useState } from 'preact/hooks';
import type { Album, AlbumPhoto } from '../../lib/types';
import { apiFetch } from '../../lib/api';
import { toast } from '../../lib/toast';
import { compressImages } from '../../lib/image-compression';
import { optimizePhotographyUrl } from '../../lib/color-contrast';
import {
  calculateResizeTransform,
  calculateRotationAngle,
  getRotatedCursor,
  type TransformHandle,
} from '../../lib/canvas-transform';

interface Props {
  album: Album;
  onAlbumUpdated: (updated: Album) => void;
  canvasMode: boolean;
  setCanvasMode: (v: boolean) => void;
}

export default function AlbumAdminCanvas({ album, onAlbumUpdated, canvasMode, setCanvasMode }: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditMeta, setShowEditMeta] = useState(false);

  // Add photos state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [directUrl, setDirectUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape' | 'square'>('portrait');
  const [uploadProgress, setUploadProgress] = useState('');
  const [uploading, setUploading] = useState(false);

  // Edit album metadata state
  const [metaName, setMetaName] = useState(album.title || album.name);
  const [metaSub, setMetaSub] = useState(album.subtitle || '');
  const [metaDesc, setMetaDesc] = useState(album.description || '');
  const [metaBg, setMetaBg] = useState(album.backgroundColor || '#f2ede4');
  const [savingMeta, setSavingMeta] = useState(false);

  const handleUploadPhotos = async (e: Event) => {
    e.preventDefault();
    setUploading(true);
    try {
      if (selectedFiles.length > 0) {
        setUploadProgress(`Comprimiendo 0/${selectedFiles.length}...`);
        const compressed = await compressImages(selectedFiles, undefined, (done, total) => {
          setUploadProgress(`Comprimiendo ${done}/${total}...`);
        });
        setUploadProgress('Subiendo fotografías...');
        const fd = new FormData();
        for (const f of compressed) fd.append('files', f);
        if (caption.trim()) fd.append('caption', caption.trim());
        fd.append('orientation', orientation);

        const created = await apiFetch<AlbumPhoto[]>(`/albums/${encodeURIComponent(album.id)}/photos`, {
          method: 'POST',
          body: fd,
        });
        onAlbumUpdated({ ...album, photos: [...(album.photos || []), ...(Array.isArray(created) ? created : [])] });
        toast.success(`${compressed.length} fotografía(s) agregada(s)`);
      } else if (directUrl.trim()) {
        const created = await apiFetch<AlbumPhoto>(`/albums/${encodeURIComponent(album.id)}/photos`, {
          method: 'POST',
          body: JSON.stringify({
            imageUrl: directUrl.trim(),
            caption: caption.trim() || null,
            orientation,
          }),
        });
        onAlbumUpdated({ ...album, photos: [...(album.photos || []), created] });
        toast.success('Fotografía agregada');
      }
      setShowAddModal(false);
      setSelectedFiles([]);
      setDirectUrl('');
      setCaption('');
    } catch (err: any) {
      toast.error(err?.message || 'Error agregando fotografías');
    } finally {
      setUploading(false);
      setUploadProgress('');
    }
  };

  const handleSaveMeta = async (e: Event) => {
    e.preventDefault();
    setSavingMeta(true);
    try {
      const updated = await apiFetch<Album>(`/albums/${encodeURIComponent(album.id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: metaName.trim(),
          name: metaName.trim(),
          subtitle: metaSub.trim(),
          description: metaDesc.trim(),
          backgroundColor: metaBg.trim(),
        }),
      });
      onAlbumUpdated({ ...album, ...updated });
      toast.success('Narrativa del álbum actualizada');
      setShowEditMeta(false);
    } catch (err: any) {
      toast.error(err?.message || 'Error actualizando álbum');
    } finally {
      setSavingMeta(false);
    }
  };

  return (
    <div class="space-y-6">
      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShowEditMeta(true)}
          class="px-4 py-2 bg-white text-neutral-900 border border-neutral-300 text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          ✎ Editar Título &amp; Narrativa
        </button>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          class="px-4 py-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          + Agregar Fotografías
        </button>
        <button
          type="button"
          onClick={() => setCanvasMode(!canvasMode)}
          class={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
            canvasMode ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-neutral-900 border-neutral-300'
          }`}
        >
          {canvasMode ? 'Salir Modo Lienzo' : 'Modo Lienzo Libre (Canvas)'}
        </button>
      </div>

      {canvasMode && (
        <PhotoCanvasEditor
          album={album}
          onSaved={photos => {
            onAlbumUpdated({ ...album, photos });
            setCanvasMode(false);
          }}
          onDiscard={() => setCanvasMode(false)}
        />
      )}

      {/* Add Photos Modal */}
      {showAddModal && (
        <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
          <form onSubmit={handleUploadPhotos} class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-lg w-full p-6 sm:p-8 space-y-4" onClick={e => e.stopPropagation()}>
            <div class="flex justify-between items-center border-b border-[#f2ede4]/12 pb-3">
              <h3 class="font-display text-2xl">Agregar Fotografías</h3>
              <button type="button" onClick={() => setShowAddModal(false)} class="cursor-pointer">✕</button>
            </div>
            <div class="space-y-1.5">
              <label class="font-mono-meta text-[#8f877b] block">Seleccionar archivos (compresión automática)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={e => setSelectedFiles(Array.from((e.target as HTMLInputElement).files || []))}
                class="w-full text-xs"
              />
              {selectedFiles.length > 0 && <p class="text-xs text-[#c87d4b]">{selectedFiles.length} archivo(s) listos</p>}
            </div>
            <input type="text" placeholder="O pegar URL directa de imagen" value={directUrl} onInput={e => setDirectUrl((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
            <div class="grid grid-cols-2 gap-3">
              <select value={orientation} onChange={e => setOrientation((e.target as HTMLSelectElement).value as any)} class="bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm">
                <option value="portrait">Vertical (Portrait)</option>
                <option value="landscape">Horizontal (Landscape)</option>
                <option value="square">Cuadrada (Square)</option>
              </select>
              <input type="text" placeholder="Epígrafe opcional" value={caption} onInput={e => setCaption((e.target as HTMLInputElement).value)} class="bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
            </div>
            {uploadProgress && <p class="text-xs font-mono text-[#c87d4b]">{uploadProgress}</p>}
            <div class="flex justify-end gap-3 pt-3 border-t border-[#f2ede4]/12">
              <button type="button" onClick={() => setShowAddModal(false)} class="px-4 py-2 text-xs uppercase cursor-pointer">Cancelar</button>
              <button type="submit" disabled={uploading} class="px-6 py-2 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase cursor-pointer">
                {uploading ? 'Procesando...' : 'Subir'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Album Metadata Modal */}
      {showEditMeta && (
        <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowEditMeta(false)}>
          <form onSubmit={handleSaveMeta} class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-lg w-full p-6 sm:p-8 space-y-4" onClick={e => e.stopPropagation()}>
            <div class="flex justify-between items-center border-b border-[#f2ede4]/12 pb-3">
              <h3 class="font-display text-2xl">Editar Narrativa del Álbum</h3>
              <button type="button" onClick={() => setShowEditMeta(false)} class="cursor-pointer">✕</button>
            </div>
            <input type="text" required value={metaName} onInput={e => setMetaName((e.target as HTMLInputElement).value)} placeholder="Título" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
            <input type="text" value={metaSub} onInput={e => setMetaSub((e.target as HTMLInputElement).value)} placeholder="Subtítulo" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
            <textarea rows={3} value={metaDesc} onInput={e => setMetaDesc((e.target as HTMLTextAreaElement).value)} placeholder="Descripción" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
            <div class="flex items-center gap-3">
              <span class="font-mono-meta text-[#8f877b]">Fondo:</span>
              <input type="color" value={metaBg} onChange={e => setMetaBg((e.target as HTMLInputElement).value)} class="w-8 h-8" />
              <input type="text" value={metaBg} onInput={e => setMetaBg((e.target as HTMLInputElement).value)} class="w-28 bg-[#0b0a09] border border-[#f2ede4]/20 px-2 py-1 text-xs font-mono" />
            </div>
            <div class="flex justify-end gap-3 pt-3 border-t border-[#f2ede4]/12">
              <button type="button" onClick={() => setShowEditMeta(false)} class="px-4 py-2 text-xs uppercase cursor-pointer">Cancelar</button>
              <button type="submit" disabled={savingMeta} class="px-6 py-2 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase cursor-pointer">
                {savingMeta ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function PhotoCanvasEditor({
  album,
  onSaved,
  onDiscard,
}: {
  album: Album;
  onSaved: (photos: AlbumPhoto[]) => void;
  onDiscard: () => void;
}) {
  const [photos, setPhotos] = useState<AlbumPhoto[]>(() =>
    (album.photos || []).map((p, i) => ({
      ...p,
      x: p.x ?? (i % 3) * 440 + 24,
      y: p.y ?? Math.floor(i / 3) * 520 + 24,
      width: p.width && p.width >= 120 ? p.width : p.orientation === 'landscape' ? 540 : 380,
      height: p.height && p.height >= 120 ? p.height : p.orientation === 'landscape' ? 360 : 500,
      rotation: p.rotation || 0,
      zIndex: p.zIndex || i + 1,
    }))
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const maxZ = useRef(photos.reduce((m, p) => Math.max(m, p.zIndex || 1), 20));

  const selectedPhoto = photos.find(p => p.id === selectedId) || null;

  const selectPhoto = (id: string) => {
    setSelectedId(id);
  };

  const updateOne = (id: string, patch: Partial<AlbumPhoto>) => {
    setPhotos(prev => prev.map(p => (p.id === id ? { ...p, ...patch } : p)));
  };

  const startDrag = (e: PointerEvent, p: AlbumPhoto) => {
    e.preventDefault();
    e.stopPropagation();
    selectPhoto(p.id);
    const sx = e.clientX;
    const sy = e.clientY;
    const ix = p.x || 0;
    const iy = p.y || 0;
    const onMove = (ev: PointerEvent) => {
      updateOne(p.id, {
        x: Math.max(0, Math.round(ix + (ev.clientX - sx))),
        y: Math.max(0, Math.round(iy + (ev.clientY - sy))),
      });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResize = (e: PointerEvent, p: AlbumPhoto, handle: TransformHandle) => {
    e.preventDefault();
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    const startRect = {
      x: p.x || 0,
      y: p.y || 0,
      width: p.width || 380,
      height: p.height || 500,
      rotation: p.rotation || 0,
    };
    const onMove = (ev: PointerEvent) => {
      const res = calculateResizeTransform(startRect, handle, ev.clientX - sx, ev.clientY - sy, 120, 120, ev.shiftKey);
      updateOne(p.id, {
        x: Math.max(0, Math.round(res.x)),
        y: Math.max(0, Math.round(res.y)),
        width: Math.round(res.width),
        height: Math.round(res.height),
      });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startRotate = (e: PointerEvent, p: AlbumPhoto) => {
    e.preventDefault();
    e.stopPropagation();
    const el = (e.currentTarget as HTMLElement).closest('[data-canvas-photo]') as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const onMove = (ev: PointerEvent) => {
      updateOne(p.id, { rotation: calculateRotationAngle(cx, cy, ev.clientX, ev.clientY, ev.shiftKey ? 12 : 4) });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const autoCollage = () => {
    setPhotos(prev =>
      prev.map((p, i) => ({
        ...p,
        x: (i % 3) * 430 + 24,
        y: Math.floor(i / 3) * 520 + (i % 3 === 1 ? 48 : 16),
        width: p.orientation === 'landscape' ? 400 : 360,
        height: p.orientation === 'landscape' ? 280 : 460,
        rotation: 0,
        zIndex: i + 1,
      }))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = photos.map(p => ({
        id: p.id,
        x: p.x || 0,
        y: p.y || 0,
        width: p.width || 380,
        height: p.height || 500,
        zIndex: p.zIndex || 1,
        rotation: p.rotation || 0,
      }));
      await apiFetch('/admin/photos/layout', { method: 'PUT', body: JSON.stringify(payload) });
      toast.success('Diseño de fotografías guardado');
      onSaved(photos);
    } catch (err: any) {
      toast.error(err?.message || 'Error guardando diseño');
    } finally {
      setSaving(false);
    }
  };

  const canvasHeight = Math.max(900, ...photos.map(p => (p.y || 0) + (p.height || 400) + 120));

  return (
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-[#141210] text-[#f2ede4] text-xs">
        <div class="flex items-center gap-4">
          <strong>Editor Collage de Fotos</strong>
          {selectedPhoto && (
            <span class="font-mono text-[10px] text-[#c87d4b]">
              {Math.round(selectedPhoto.width || 0)}×{Math.round(selectedPhoto.height || 0)}px · {selectedPhoto.rotation || 0}°
            </span>
          )}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          {selectedPhoto && (
            <>
              <button type="button" onClick={() => updateOne(selectedPhoto.id, { rotation: 0 })} class="px-2.5 py-1.5 border border-[#f2ede4]/20 text-[10px] uppercase cursor-pointer">0°</button>
              <button type="button" onClick={() => { maxZ.current += 1; updateOne(selectedPhoto.id, { zIndex: maxZ.current }); }} class="px-2.5 py-1.5 border border-[#f2ede4]/20 text-[10px] uppercase cursor-pointer">▲ Frente</button>
              <button type="button" onClick={() => updateOne(selectedPhoto.id, { zIndex: 1 })} class="px-2.5 py-1.5 border border-[#f2ede4]/20 text-[10px] uppercase cursor-pointer">▼ Fondo</button>
            </>
          )}
          <button type="button" onClick={autoCollage} class="px-3 py-1.5 bg-white text-neutral-900 font-semibold uppercase cursor-pointer">Auto Collage</button>
          <button type="button" onClick={onDiscard} class="px-3 py-1.5 border border-[#f2ede4]/25 uppercase cursor-pointer">Descartar</button>
          <button type="button" disabled={saving} onClick={handleSave} class="px-4 py-1.5 bg-[#c87d4b] text-[#0b0a09] font-semibold uppercase cursor-pointer">
            {saving ? 'Guardando...' : 'Guardar Diseño'}
          </button>
        </div>
      </div>

      <div class="w-full overflow-x-auto border-2 border-dashed border-[#c87d4b]/80 bg-[#c87d4b]/[0.03]">
        <div
          onClick={() => setSelectedId(null)}
          class="relative min-w-[1320px] select-none"
          style={{
            height: `${canvasHeight}px`,
            backgroundImage: 'radial-gradient(circle, rgba(200,125,75,0.28) 1.2px, transparent 1.2px)',
            backgroundSize: '28px 28px',
          }}
        >
          {photos.map(p => {
            const isSel = selectedId === p.id;
            return (
              <div
                key={p.id}
                data-canvas-photo
                onPointerDown={e => startDrag(e as any, p)}
                onClick={e => { e.stopPropagation(); selectPhoto(p.id); }}
                class="absolute cursor-grab active:cursor-grabbing touch-none"
                style={{
                  left: `${p.x || 0}px`,
                  top: `${p.y || 0}px`,
                  width: `${p.width || 380}px`,
                  height: `${p.height || 500}px`,
                  zIndex: p.zIndex || 1,
                }}
              >
                <div class="w-full h-full relative" style={{ transform: `rotate(${p.rotation || 0}deg)` }}>
                  <img
                    src={optimizePhotographyUrl(p.imageUrl, 900)}
                    alt={p.caption || ''}
                    draggable={false}
                    class={`w-full h-full object-cover pointer-events-none ${isSel ? 'ring-2 ring-[#c87d4b]' : ''}`}
                  />
                  {p.caption && (
                    <span class="absolute bottom-2 left-2 px-2 py-0.5 bg-[#feea68] text-[#0b0a09] font-mono text-[10px]">
                      {p.caption}
                    </span>
                  )}

                  {isSel && (
                    <>
                      <div class="absolute -top-6 left-1/2 -translate-x-1/2 w-[1.5px] h-6 bg-[#c87d4b]" />
                      <div class="rotate-handle" onPointerDown={e => startRotate(e as any, p)} title="Rotar">↻</div>
                      {(['nw', 'ne', 'se', 'sw', 'n', 's', 'e', 'w'] as TransformHandle[]).map(h => (
                        <div
                          key={h}
                          class={`resize-handle ${h.length === 2 ? 'resize-corner' : 'resize-edge'} resize-${h}`}
                          style={{ cursor: getRotatedCursor(h, p.rotation || 0) }}
                          onPointerDown={e => startResize(e as any, p, h)}
                        />
                      ))}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

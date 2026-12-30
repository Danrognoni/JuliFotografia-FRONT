import { useEffect, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import type {
  Album,
  AuthResponse,
  ContactMessage,
  CustomAttribute,
  EditFieldConfig,
  PhysicalPhotoItem,
  PhysicalStoreConfig,
  SiteContent,
} from '../../lib/types';
import { clearAuth, getStoredUser, isAdminAuthenticated, onAuthChange, saveAuth } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { toast } from '../../lib/toast';
import { compressImage } from '../../lib/image-compression';
import {
  applyGlobalFontToDOM,
  optimizePhotographyUrl,
  resolveEditorialBg,
} from '../../lib/color-contrast';
import {
  calculateResizeTransform,
  calculateRotationAngle,
  getRotatedCursor,
  type TransformHandle,
} from '../../lib/canvas-transform';

interface Props {
  initialSiteContent: SiteContent;
  initialAlbums: Album[];
  initialPhysicalConfig: PhysicalStoreConfig;
  initialLoginOpen: boolean;
}

const COLOR_PRESETS = ['#f2ede4', '#faf7f2', '#e6dfd3', '#141210', '#0b0a09', '#1d3935'];

const FONT_CATALOG: { name: string; category: 'Serif' | 'Sans-Serif' | 'Display' }[] = [
  { name: 'Cormorant Garamond', category: 'Serif' },
  { name: 'Playfair Display', category: 'Serif' },
  { name: 'Bodoni Moda', category: 'Serif' },
  { name: 'DM Serif Display', category: 'Serif' },
  { name: 'Lora', category: 'Serif' },
  { name: 'Prata', category: 'Serif' },
  { name: 'Italiana', category: 'Serif' },
  { name: 'Cinzel', category: 'Display' },
  { name: 'Cinzel Decorative', category: 'Display' },
  { name: 'Abril Fatface', category: 'Display' },
  { name: 'Syne', category: 'Display' },
  { name: 'Plus Jakarta Sans', category: 'Sans-Serif' },
  { name: 'Inter', category: 'Sans-Serif' },
  { name: 'Manrope', category: 'Sans-Serif' },
  { name: 'Montserrat', category: 'Sans-Serif' },
  { name: 'Outfit', category: 'Sans-Serif' },
  { name: 'Space Grotesk', category: 'Sans-Serif' },
];

const PHYSICAL_ATTR_PRESETS = [
  { label: 'Tamaño', placeholder: 'Ej: 40x60 cm' },
  { label: 'Papel / Soporte', placeholder: 'Ej: Algodón Hahnemühle 308g' },
  { label: 'Tipo de Marco', placeholder: 'Ej: Madera paraíso varilla chata' },
  { label: 'Edición / Tirada', placeholder: 'Ej: Edición limitada de 15' },
  { label: 'Acabado', placeholder: 'Ej: Vidrio antireflejo' },
  { label: 'Firma de Autor', placeholder: 'Ej: Firmada y numerada al dorso' },
];

export default function AdminWorkspace({
  initialSiteContent,
  initialAlbums,
  initialPhysicalConfig,
  initialLoginOpen,
}: Props) {
  const [isAdmin, setIsAdmin] = useState(isAdminAuthenticated());
  const [userEmail, setUserEmail] = useState(getStoredUser()?.email || '');
  const [siteContent, setSiteContent] = useState<SiteContent>(initialSiteContent);
  const [albums, setAlbums] = useState<Album[]>(initialAlbums);
  const [physicalConfig, setPhysicalConfig] = useState<PhysicalStoreConfig>(initialPhysicalConfig);

  // Modals
  const [showLogin, setShowLogin] = useState(initialLoginOpen && !isAdminAuthenticated());
  const [showVisibilityMenu, setShowVisibilityMenu] = useState(false);
  const [showTypography, setShowTypography] = useState(false);
  const [showInbox, setShowInbox] = useState(false);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [editModal, setEditModal] = useState<{ title: string; fields: EditFieldConfig[] } | null>(null);
  const [albumModal, setAlbumModal] = useState<{ open: boolean; editing: Album | null }>({ open: false, editing: null });
  const [albumToDelete, setAlbumToDelete] = useState<Album | null>(null);
  const [physicalConfigModal, setPhysicalConfigModal] = useState(false);
  const [physicalPhotoModal, setPhysicalPhotoModal] = useState<{ open: boolean; editing: PhysicalPhotoItem | null }>({ open: false, editing: null });

  // Portfolio Canvas Mode
  const [canvasMode, setCanvasMode] = useState(false);

  // Sync header top offset & hidden sections when admin logs in/out
  useEffect(() => {
    const header = document.getElementById('site-header');
    if (header) {
      header.classList.toggle('md:top-[38px]', isAdmin);
      header.classList.toggle('top-0', !isAdmin);
    }
    // Reveal hidden draft sections to admin
    document.querySelectorAll<HTMLElement>('[data-section-hidden="true"]').forEach(sec => {
      sec.classList.toggle('hidden', !isAdmin);
    });
  }, [isAdmin]);

  // Hide public portfolio grids while canvas mode is open
  useEffect(() => {
    const exh = document.getElementById('portfolio-exhibition-view');
    const idx = document.getElementById('portfolio-index-view');
    if (canvasMode) {
      exh?.classList.add('hidden');
      idx?.classList.add('hidden');
    } else {
      exh?.classList.remove('hidden');
    }
  }, [canvasMode]);

  useEffect(() => {
    const offAuth = onAuthChange(admin => {
      setIsAdmin(admin);
      setUserEmail(getStoredUser()?.email || '');
      if (admin) setShowLogin(false);
    });
    const onOpenLogin = () => setShowLogin(true);
    const onOpenPhysCfg = (e: Event) => {
      const cfg = (e as CustomEvent<PhysicalStoreConfig>).detail;
      if (cfg) setPhysicalConfig(cfg);
      setPhysicalConfigModal(true);
    };
    const onOpenPhysPhoto = (e: Event) => {
      const item = (e as CustomEvent<PhysicalPhotoItem | null>).detail;
      setPhysicalPhotoModal({ open: true, editing: item || null });
    };
    const onTogglePhysVis = async (e: Event) => {
      const visible = Boolean((e as CustomEvent<boolean>).detail);
      await togglePhysicalVisibility(visible);
    };

    window.addEventListener('juli:open-login-modal', onOpenLogin);
    window.addEventListener('juli:admin-open-physical-config', onOpenPhysCfg);
    window.addEventListener('juli:admin-open-physical-photo', onOpenPhysPhoto);
    window.addEventListener('juli:admin-toggle-physical-visibility', onTogglePhysVis);
    return () => {
      offAuth();
      window.removeEventListener('juli:open-login-modal', onOpenLogin);
      window.removeEventListener('juli:admin-open-physical-config', onOpenPhysCfg);
      window.removeEventListener('juli:admin-open-physical-photo', onOpenPhysPhoto);
      window.removeEventListener('juli:admin-toggle-physical-visibility', onTogglePhysVis);
    };
  }, [physicalConfig]);

  const updateSiteContent = async (patch: Partial<SiteContent>, reload = true) => {
    const merged = { ...siteContent, ...patch };
    const saved = await apiFetch<SiteContent>('/site-content', {
      method: 'PUT',
      body: JSON.stringify(merged),
    });
    setSiteContent({ ...merged, ...saved });
    toast.success('Cambios guardados');
    if (reload) setTimeout(() => window.location.reload(), 350);
  };

  const togglePhysicalVisibility = async (visible: boolean) => {
    const merged = { ...physicalConfig, isVisible: visible };
    const saved = await apiFetch<PhysicalStoreConfig>('/physical-store/config', {
      method: 'PUT',
      body: JSON.stringify(merged),
    });
    setPhysicalConfig({ ...merged, ...saved });
    window.dispatchEvent(new CustomEvent('juli:physical-store-refresh'));
    toast.success(visible ? 'Sección Obras Físicas visible al público' : 'Sección Obras Físicas oculta');
  };

  const visibleSectionsCount =
    (siteContent.isSobreMiVisible !== false ? 1 : 0) +
    (siteContent.isFaqVisible !== false ? 1 : 0) +
    (siteContent.isContactoVisible !== false ? 1 : 0) +
    (physicalConfig.isVisible !== false ? 1 : 0);

  const openEdit = (section: string) => {
    const map: Record<string, { title: string; fields: EditFieldConfig[] }> = {
      hero: {
        title: 'Editar Portada (Hero)',
        fields: [
          { key: 'heroTitle', label: 'Título Principal (Editorial)', type: 'text' },
          { key: 'heroSubtitle', label: 'Subtítulo / Slogan', type: 'text' },
          { key: 'heroButtonText', label: 'Texto del Botón', type: 'text' },
          { key: 'heroBgUrl', label: 'Foto de Fondo Panorámica', type: 'image' },
        ],
      },
      portfolio: {
        title: 'Editar Sección Portfolio',
        fields: [
          { key: 'portfolioTitle', label: 'Título Principal', type: 'text' },
          { key: 'portfolioBgColor', label: 'Color de Fondo (HEX)', type: 'text' },
        ],
      },
      story: {
        title: 'Editar Interludio (Detrás del Lente)',
        fields: [
          { key: 'storyKickerLeft', label: 'Texto Izquierdo', type: 'text' },
          { key: 'storyKickerRight', label: 'Texto Derecho', type: 'text' },
          { key: 'storyButtonText', label: 'Texto del Botón', type: 'text' },
          { key: 'storyPortraitUrl', label: 'Retrato Central', type: 'image' },
          { key: 'storyBgUrl', label: 'Fondo Panorámico', type: 'image' },
        ],
      },
      about: {
        title: 'Editar Sobre Mí',
        fields: [
          { key: 'aboutTitle', label: 'Título / Nombre', type: 'text' },
          { key: 'aboutSubtitle', label: 'Especialidad', type: 'text' },
          { key: 'aboutBio', label: 'Biografía', type: 'textarea' },
          { key: 'aboutQuote', label: 'Cita de Artista', type: 'textarea' },
          { key: 'aboutImageUrl', label: 'Foto de Perfil', type: 'image' },
          { key: 'sobreMiBgColor', label: 'Color de Fondo (HEX)', type: 'text' },
        ],
      },
      contact: {
        title: 'Editar Contacto',
        fields: [
          { key: 'contactTitle', label: 'Título', type: 'text' },
          { key: 'contactSubtitle', label: 'Subtítulo', type: 'textarea' },
          { key: 'contactEmail', label: 'Email', type: 'text' },
          { key: 'contactPhone', label: 'Teléfono / WhatsApp', type: 'text' },
          { key: 'contactLocation', label: 'Ubicación', type: 'text' },
          { key: 'instagramHandle', label: 'Instagram', type: 'text' },
          { key: 'whatsappNumber', label: 'WhatsApp (con código de país)', type: 'text' },
          { key: 'contactoBgColor', label: 'Color de Fondo (HEX)', type: 'text' },
        ],
      },
      footer: {
        title: 'Editar Pie de Página',
        fields: [
          { key: 'footerText', label: 'Texto Descriptivo', type: 'textarea' },
          { key: 'copyrightText', label: 'Copyright', type: 'text' },
        ],
      },
    };
    if (map[section]) setEditModal(map[section]);
  };

  const renderSlot = (slotName: string, node: preact.ComponentChildren) => {
    const el = document.querySelector(`[data-admin-slot="${slotName}"]`);
    return el ? createPortal(node, el) : null;
  };

  const renderAlbumActions = () =>
    albums.map(album => {
      const el = document.querySelector(`[data-admin-album-actions="${CSS.escape(album.id)}"]`);
      if (!el) return null;
      return createPortal(
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            onClick={e => { e.preventDefault(); e.stopPropagation(); setAlbumModal({ open: true, editing: album }); }}
            class="w-9 h-9 bg-[#0b0a09]/85 hover:bg-[#c87d4b] text-white hover:text-[#0b0a09] text-xs cursor-pointer"
            title="Editar álbum"
          >
            ✎
          </button>
          <button
            type="button"
            onClick={e => { e.preventDefault(); e.stopPropagation(); setAlbumToDelete(album); }}
            class="w-9 h-9 bg-[#0b0a09]/85 hover:bg-rose-600 text-white text-xs cursor-pointer"
            title="Eliminar álbum"
          >
            ✕
          </button>
        </div>,
        el
      );
    });

  return (
    <>
      {/* Fixed Admin Top Bar */}
      {isAdmin && (
        <div class="hidden md:flex fixed top-0 left-0 right-0 h-[38px] z-[9980] bg-[#141210] border-b border-[#c87d4b]/40 text-[#f2ede4] px-6 items-center justify-between text-xs">
          <div class="flex items-center gap-3">
            <span class="w-2 h-2 rounded-full bg-emerald-400" />
            <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-[#c87d4b]">Modo Estudio</span>
            <span class="text-[#8f877b]">{userEmail}</span>
          </div>

          <div class="flex items-center gap-3">
            {/* Visibility Dropdown */}
            <div class="relative">
              <button
                type="button"
                onClick={() => setShowVisibilityMenu(v => !v)}
                class="px-2.5 py-1 bg-[#1c1917] hover:bg-[#292522] border border-[#f2ede4]/15 font-mono text-[10px] uppercase tracking-wider cursor-pointer"
              >
                Secciones {visibleSectionsCount}/4 ▾
              </button>
              {showVisibilityMenu && (
                <div class="absolute right-0 mt-1.5 w-60 bg-[#141210] border border-[#f2ede4]/20 shadow-2xl p-3 space-y-2 z-50">
                  {[
                    { label: 'Obras Físicas', checked: physicalConfig.isVisible !== false, onToggle: () => togglePhysicalVisibility(physicalConfig.isVisible === false) },
                    { label: 'Sobre Mí', checked: siteContent.isSobreMiVisible !== false, onToggle: () => updateSiteContent({ isSobreMiVisible: siteContent.isSobreMiVisible === false }) },
                    { label: 'FAQ', checked: siteContent.isFaqVisible !== false, onToggle: () => updateSiteContent({ isFaqVisible: siteContent.isFaqVisible === false }) },
                    { label: 'Contacto', checked: siteContent.isContactoVisible !== false, onToggle: () => updateSiteContent({ isContactoVisible: siteContent.isContactoVisible === false }) },
                  ].map(row => (
                    <label key={row.label} class="flex items-center justify-between text-xs cursor-pointer py-1">
                      <span>{row.label}</span>
                      <input type="checkbox" checked={row.checked} onChange={row.onToggle} class="accent-[#c87d4b] cursor-pointer" />
                    </label>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowTypography(true)}
              class="px-2.5 py-1 bg-[#1c1917] hover:bg-[#292522] border border-[#f2ede4]/15 font-mono text-[10px] uppercase tracking-wider cursor-pointer"
            >
              Tipografías
            </button>
            <button
              type="button"
              onClick={() => setShowInbox(true)}
              class="px-2.5 py-1 bg-[#1c1917] hover:bg-[#292522] border border-[#f2ede4]/15 font-mono text-[10px] uppercase tracking-wider cursor-pointer"
            >
              Mensajes
            </button>
            <button
              type="button"
              onClick={() => setShowPhotoUpload(true)}
              class="px-2.5 py-1 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] font-mono text-[10px] font-semibold uppercase tracking-wider cursor-pointer"
            >
              + Subir Foto
            </button>
            <button
              type="button"
              onClick={() => { clearAuth(); toast.info('Sesión cerrada'); }}
              class="px-2.5 py-1 text-rose-300 hover:text-rose-200 font-mono text-[10px] uppercase tracking-wider cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>
      )}

      {/* In-Situ Admin Portals */}
      {isAdmin && renderSlot('hero', (
        <button type="button" onClick={() => openEdit('hero')} class="bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] shadow-xl cursor-pointer">
          ✎ Editar Portada
        </button>
      ))}

      {isAdmin && renderSlot('portfolio-toolbar', (
        <>
          <button
            type="button"
            onClick={() => openEdit('portfolio')}
            class="px-3.5 py-2 bg-white text-neutral-900 border border-neutral-300 text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            ✎ Título / Fondo
          </button>
          <button
            type="button"
            onClick={() => setCanvasMode(v => !v)}
            class={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
              canvasMode ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-neutral-900 border-neutral-300'
            }`}
          >
            {canvasMode ? 'Salir Canvas' : 'Editar Lienzo'}
          </button>
          {!canvasMode && (
            <button
              type="button"
              onClick={() => setAlbumModal({ open: true, editing: null })}
              class="px-3.5 py-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              + Nuevo Álbum
            </button>
          )}
        </>
      ))}

      {isAdmin && canvasMode && renderSlot('portfolio-canvas', (
        <PortfolioCanvasEditor
          albums={albums}
          onSaved={updated => {
            setAlbums(updated);
            setCanvasMode(false);
            setTimeout(() => window.location.reload(), 300);
          }}
          onCancel={() => setCanvasMode(false)}
        />
      ))}

      {isAdmin && renderAlbumActions()}

      {isAdmin && renderSlot('story', (
        <button type="button" onClick={() => openEdit('story')} class="bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer">
          ✎ Editar Interludio
        </button>
      ))}

      {isAdmin && renderSlot('about', (
        <>
          <BgColorButton
            current={resolveEditorialBg(siteContent.sobreMiBgColor, '#faf7f2')}
            onSave={hex => updateSiteContent({ sobreMiBgColor: hex })}
          />
          <button type="button" onClick={() => openEdit('about')} class="bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer">
            ✎ Editar Sobre Mí
          </button>
        </>
      ))}

      {isAdmin && renderSlot('faq', (
        <BgColorButton
          current={resolveEditorialBg(siteContent.faqBgColor, '#f2ede4')}
          onSave={hex => updateSiteContent({ faqBgColor: hex })}
        />
      ))}

      {isAdmin && renderSlot('contact', (
        <>
          <BgColorButton
            current={resolveEditorialBg(siteContent.contactoBgColor, '#0b0a09')}
            onSave={hex => updateSiteContent({ contactoBgColor: hex })}
          />
          <button type="button" onClick={() => openEdit('contact')} class="bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer">
            ✎ Editar Contacto
          </button>
        </>
      ))}

      {isAdmin && renderSlot('footer', (
        <button type="button" onClick={() => openEdit('footer')} class="bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer">
          ✎ Editar Footer
        </button>
      ))}

      {/* Login Modal */}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}

      {/* Generic Edit Text & Image Modal */}
      {editModal && (
        <EditTextModal
          title={editModal.title}
          fields={editModal.fields}
          content={siteContent}
          onClose={() => setEditModal(null)}
          onSave={async patch => {
            await updateSiteContent(patch);
            setEditModal(null);
          }}
        />
      )}

      {/* Typography Selector Modal */}
      {showTypography && (
        <TypographyModal
          currentFont={siteContent.globalFont || 'Cormorant Garamond'}
          onClose={() => setShowTypography(false)}
          onSelect={async font => {
            applyGlobalFontToDOM(font, true);
            await updateSiteContent({ globalFont: font }, false);
            setShowTypography(false);
          }}
        />
      )}

      {/* Contact Messages Inbox Modal */}
      {showInbox && <InboxModal onClose={() => setShowInbox(false)} />}

      {/* Standalone Photo Upload Modal */}
      {showPhotoUpload && (
        <StandalonePhotoModal albums={albums} onClose={() => setShowPhotoUpload(false)} />
      )}

      {/* Album Create/Edit Modal */}
      {albumModal.open && (
        <AlbumCrudModal
          editing={albumModal.editing}
          onClose={() => setAlbumModal({ open: false, editing: null })}
          onSaved={() => {
            setAlbumModal({ open: false, editing: null });
            window.location.reload();
          }}
        />
      )}

      {/* Delete Album Confirm */}
      {albumToDelete && (
        <div class="fixed inset-0 z-[9995] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setAlbumToDelete(null)}>
          <div class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-sm w-full p-7" onClick={e => e.stopPropagation()}>
            <span class="font-mono-meta text-rose-400 block mb-2">Confirmación</span>
            <h4 class="font-display text-2xl mb-2">¿Eliminar álbum?</h4>
            <p class="text-xs text-[#c7bfb3] mb-6">
              Se eliminará <strong>"{albumToDelete.title || albumToDelete.name}"</strong> y todas sus fotografías.
            </p>
            <div class="flex justify-end gap-3">
              <button type="button" onClick={() => setAlbumToDelete(null)} class="px-4 py-2 text-xs uppercase tracking-wider text-[#c7bfb3] cursor-pointer">
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await apiFetch(`/albums/${encodeURIComponent(albumToDelete.id)}`, { method: 'DELETE' });
                    toast.success('Álbum eliminado');
                    window.location.reload();
                  } catch (err: any) {
                    toast.error(err?.message || 'Error al eliminar');
                  }
                }}
                class="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Physical Store Config Modal */}
      {physicalConfigModal && (
        <PhysicalStoreConfigModal
          config={physicalConfig}
          onClose={() => setPhysicalConfigModal(false)}
          onSaved={cfg => {
            setPhysicalConfig(cfg);
            setPhysicalConfigModal(false);
            window.dispatchEvent(new CustomEvent('juli:physical-store-refresh'));
          }}
        />
      )}

      {/* Physical Photo CRUD Modal */}
      {physicalPhotoModal.open && (
        <PhysicalPhotoCrudModal
          editing={physicalPhotoModal.editing}
          onClose={() => setPhysicalPhotoModal({ open: false, editing: null })}
          onSaved={() => {
            setPhysicalPhotoModal({ open: false, editing: null });
            window.dispatchEvent(new CustomEvent('juli:physical-store-refresh'));
          }}
        />
      )}
    </>
  );
}

/* ==================== SUB-COMPONENTS ==================== */

function BgColorButton({ current, onSave }: { current: string; onSave: (hex: string) => void }) {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState(current);
  return (
    <div class="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        class="inline-flex items-center gap-2 px-3 py-2 bg-white text-neutral-900 border border-neutral-300 text-xs font-semibold cursor-pointer"
      >
        <span class="w-3.5 h-3.5 rounded-full border border-black/20" style={{ backgroundColor: val }} />
        <span>Fondo</span>
      </button>
      {open && (
        <div class="absolute right-0 mt-2 z-50 p-4 bg-white text-neutral-900 border border-neutral-200 shadow-2xl w-64 space-y-3">
          <div class="flex justify-between items-center text-xs font-bold uppercase">
            <span>Color de Fondo</span>
            <button type="button" onClick={() => setOpen(false)} class="cursor-pointer">✕</button>
          </div>
          <div class="grid grid-cols-6 gap-2">
            {COLOR_PRESETS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => { setVal(c); onSave(c); setOpen(false); }}
                class="w-7 h-7 border border-neutral-300 cursor-pointer"
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
          </div>
          <div class="flex items-center gap-2">
            <input type="color" value={val} onChange={e => { const v = (e.target as HTMLInputElement).value; setVal(v); onSave(v); }} class="w-8 h-8 cursor-pointer" />
            <input
              type="text"
              value={val}
              onInput={e => setVal((e.target as HTMLInputElement).value)}
              onBlur={() => onSave(val)}
              class="flex-1 border border-neutral-300 px-2 py-1 text-xs font-mono uppercase"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function LoginModal({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState('julietamarateo4@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const auth = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      saveAuth(auth);
      toast.success('¡Bienvenida al modo estudio!');
      onClose();
    } catch (ex: any) {
      setErr(ex?.message || 'Credenciales inválidas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-md w-full p-8 space-y-6" onClick={e => e.stopPropagation()}>
        <div class="flex items-center justify-between">
          <div>
            <span class="font-mono-meta text-[#c87d4b] block">Modo Estudio</span>
            <h3 class="font-display text-3xl font-light mt-1">Acceso Administrador</h3>
          </div>
          <button type="button" onClick={onClose} class="text-[#8f877b] hover:text-white cursor-pointer">✕</button>
        </div>

        <form onSubmit={handleSubmit} class="space-y-5">
          <div>
            <label class="font-mono-meta text-[#8f877b] block mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onInput={e => setEmail((e.target as HTMLInputElement).value)}
              class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3.5 py-2.5 text-sm focus:border-[#c87d4b] focus:outline-none"
            />
          </div>
          <div>
            <label class="font-mono-meta text-[#8f877b] block mb-1.5">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onInput={e => setPassword((e.target as HTMLInputElement).value)}
              class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3.5 py-2.5 text-sm focus:border-[#c87d4b] focus:outline-none"
            />
          </div>
          {err && <p class="text-xs text-rose-400">{err}</p>}
          <button
            type="submit"
            disabled={loading}
            class="w-full py-3.5 bg-[#c87d4b] hover:bg-[#dfa074] disabled:opacity-50 text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
          >
            {loading ? 'Ingresando...' : 'Ingresar →'}
          </button>
        </form>
      </div>
    </div>
  );
}

function EditTextModal({
  title,
  fields,
  content,
  onClose,
  onSave,
}: {
  title: string;
  fields: EditFieldConfig[];
  content: SiteContent;
  onClose: () => void;
  onSave: (patch: Partial<SiteContent>) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of fields) init[f.key] = String(content[f.key] ?? '');
    return init;
  });
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (key: string, file: File) => {
    setUploadingKey(key);
    try {
      const compressed = await compressImage(file);
      const fd = new FormData();
      fd.append('file', compressed);
      fd.append('field', key);
      const res = await apiFetch<{ url: string }>('/site-content/upload', { method: 'POST', body: fd });
      if (res?.url) {
        setValues(v => ({ ...v, [key]: res.url }));
        toast.success('Imagen subida');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Error subiendo imagen');
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-6" onClick={e => e.stopPropagation()}>
        <div class="flex items-center justify-between border-b border-[#f2ede4]/12 pb-4">
          <h3 class="font-display text-2xl">{title}</h3>
          <button type="button" onClick={onClose} class="text-[#8f877b] hover:text-white cursor-pointer">✕</button>
        </div>

        <div class="space-y-5">
          {fields.map(f => (
            <div key={f.key} class="space-y-1.5">
              <label class="font-mono-meta text-[#c7bfb3] block">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={4}
                  value={values[f.key] || ''}
                  onInput={e => setValues(v => ({ ...v, [f.key]: (e.target as HTMLTextAreaElement).value }))}
                  class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm focus:border-[#c87d4b] focus:outline-none"
                />
              ) : f.type === 'image' ? (
                <div class="space-y-2">
                  {values[f.key] && (
                    <img src={optimizePhotographyUrl(values[f.key], 400)} alt={f.label} class="h-28 w-auto object-cover border border-[#f2ede4]/15" />
                  )}
                  <div class="flex items-center gap-2">
                    <input
                      type="text"
                      value={values[f.key] || ''}
                      onInput={e => setValues(v => ({ ...v, [f.key]: (e.target as HTMLInputElement).value }))}
                      placeholder="URL de imagen..."
                      class="flex-1 bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-xs"
                    />
                    <label class="px-3 py-2 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase cursor-pointer">
                      {uploadingKey === f.key ? 'Subiendo...' : 'Subir'}
                      <input
                        type="file"
                        accept="image/*"
                        class="hidden"
                        onChange={e => {
                          const file = (e.target as HTMLInputElement).files?.[0];
                          if (file) handleUpload(f.key, file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <input
                  type="text"
                  value={values[f.key] || ''}
                  onInput={e => setValues(v => ({ ...v, [f.key]: (e.target as HTMLInputElement).value }))}
                  class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm focus:border-[#c87d4b] focus:outline-none"
                />
              )}
            </div>
          ))}
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-[#f2ede4]/12">
          <button type="button" onClick={onClose} class="px-4 py-2.5 text-xs uppercase tracking-wider text-[#c7bfb3] cursor-pointer">
            Cancelar
          </button>
          <button
            type="button"
            disabled={saving || !!uploadingKey}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(values as Partial<SiteContent>);
              } catch (err: any) {
                toast.error(err?.message || 'Error guardando');
              } finally {
                setSaving(false);
              }
            }}
            class="px-6 py-2.5 bg-[#c87d4b] hover:bg-[#dfa074] disabled:opacity-50 text-[#0b0a09] text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </div>
    </div>
  );
}

function TypographyModal({
  currentFont,
  onClose,
  onSelect,
}: {
  currentFont: string;
  onClose: () => void;
  onSelect: (font: string) => Promise<void>;
}) {
  const [cat, setCat] = useState<'ALL' | 'Serif' | 'Sans-Serif' | 'Display'>('ALL');
  useEffect(() => {
    if (!document.getElementById('gf-catalog-preview')) {
      const link = document.createElement('link');
      link.id = 'gf-catalog-preview';
      link.rel = 'stylesheet';
      const families = FONT_CATALOG.map(f => `family=${encodeURIComponent(f.name).replace(/%20/g, '+')}:wght@400;600`).join('&');
      link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
      document.head.appendChild(link);
    }
  }, []);

  const list = cat === 'ALL' ? FONT_CATALOG : FONT_CATALOG.filter(f => f.category === cat);

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-3xl w-full max-h-[86vh] overflow-y-auto p-6 sm:p-8 space-y-6" onClick={e => e.stopPropagation()}>
        <div class="flex items-center justify-between border-b border-[#f2ede4]/12 pb-4">
          <h3 class="font-display text-2xl">Selector de Tipografía Editorial</h3>
          <button type="button" onClick={onClose} class="cursor-pointer">✕</button>
        </div>

        <div class="flex flex-wrap gap-2">
          {(['ALL', 'Serif', 'Sans-Serif', 'Display'] as const).map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              class={`px-3 py-1.5 text-xs font-mono uppercase cursor-pointer border ${
                cat === c ? 'bg-[#c87d4b] text-[#0b0a09] border-[#c87d4b]' : 'border-[#f2ede4]/20 text-[#c7bfb3]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {list.map(f => (
            <button
              key={f.name}
              type="button"
              onClick={() => onSelect(f.name)}
              class={`p-4 text-left border transition cursor-pointer ${
                currentFont === f.name ? 'border-[#c87d4b] bg-[#c87d4b]/10' : 'border-[#f2ede4]/15 hover:border-[#f2ede4]/40'
              }`}
            >
              <span class="font-mono text-[10px] uppercase text-[#c87d4b]">{f.category}</span>
              <p class="text-2xl mt-1" style={{ fontFamily: `'${f.name}', serif` }}>Julieta Marateo</p>
              <span class="text-xs text-[#8f877b]">{f.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function InboxModal({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiFetch<ContactMessage[]>('/contact')
      .then(list => setMessages(Array.isArray(list) ? list : []))
      .catch(err => toast.error(err?.message || 'Error cargando mensajes'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-5" onClick={e => e.stopPropagation()}>
        <div class="flex items-center justify-between border-b border-[#f2ede4]/12 pb-4">
          <h3 class="font-display text-2xl">Bandeja de Mensajes ({messages.length})</h3>
          <button type="button" onClick={onClose} class="cursor-pointer">✕</button>
        </div>

        {loading ? (
          <p class="text-xs text-[#8f877b] py-10 text-center">Cargando mensajes...</p>
        ) : messages.length === 0 ? (
          <p class="text-xs text-[#8f877b] py-10 text-center">No hay mensajes recibidos todavía.</p>
        ) : (
          <div class="space-y-4">
            {messages.map(m => (
              <div key={m.id} class={`p-4 border space-y-2 ${m.read ? 'border-[#f2ede4]/10 opacity-75' : 'border-[#c87d4b]/60 bg-[#c87d4b]/5'}`}>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    {!m.read && <span class="px-1.5 py-0.5 bg-[#c87d4b] text-[#0b0a09] font-mono text-[9px] font-bold">NUEVO</span>}
                    <strong class="text-sm">{m.name}</strong>
                    <span class="text-xs text-[#8f877b]">({m.email})</span>
                  </div>
                  <div class="flex items-center gap-2">
                    {!m.read && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/contact/${m.id}/read`, { method: 'PATCH', body: JSON.stringify({}) });
                          setMessages(prev => prev.map(x => (x.id === m.id ? { ...x, read: true } : x)));
                        }}
                        class="px-2.5 py-1 bg-[#1c1917] border border-[#f2ede4]/20 text-[10px] uppercase cursor-pointer"
                      >
                        ✓ Leído
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm('¿Eliminar mensaje?')) return;
                        await apiFetch(`/contact/${m.id}`, { method: 'DELETE' });
                        setMessages(prev => prev.filter(x => x.id !== m.id));
                      }}
                      class="px-2.5 py-1 bg-rose-600/80 text-white text-[10px] uppercase cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
                {m.subject && <p class="text-xs text-[#c87d4b]">{m.subject}</p>}
                <p class="text-xs sm:text-sm text-[#e6dfd3] whitespace-pre-wrap">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StandalonePhotoModal({ albums, onClose }: { albums: Album[]; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(albums[0]?.name || 'Portfolio');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('category', category);
      fd.append('price', '1');
      if (description.trim()) fd.append('description', description.trim());
      if (file) {
        const compressed = await compressImage(file);
        fd.append('file', compressed);
      } else if (imageUrl.trim()) {
        fd.append('imageUrl', imageUrl.trim());
      }
      await apiFetch('/photos', { method: 'POST', body: fd });
      toast.success('Fotografía subida');
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Error subiendo fotografía');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={handleSubmit} class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-lg w-full p-6 sm:p-8 space-y-4" onClick={e => e.stopPropagation()}>
        <div class="flex justify-between items-center border-b border-[#f2ede4]/12 pb-3">
          <h3 class="font-display text-2xl">Subir Fotografía</h3>
          <button type="button" onClick={onClose} class="cursor-pointer">✕</button>
        </div>
        <input type="text" required placeholder="Título *" value={title} onInput={e => setTitle((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <select value={category} onChange={e => setCategory((e.target as HTMLSelectElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm">
          {albums.map(a => <option key={a.id} value={a.name}>{a.title || a.name}</option>)}
        </select>
        <input type="file" accept="image/*" onChange={e => setFile((e.target as HTMLInputElement).files?.[0] || null)} class="w-full text-xs" />
        <input type="text" placeholder="O pegar URL directa" value={imageUrl} onInput={e => setImageUrl((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <textarea rows={3} placeholder="Descripción" value={description} onInput={e => setDescription((e.target as HTMLTextAreaElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <div class="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} class="px-4 py-2 text-xs uppercase cursor-pointer">Cancelar</button>
          <button type="submit" disabled={saving} class="px-6 py-2 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase cursor-pointer">
            {saving ? 'Subiendo...' : 'Publicar'}
          </button>
        </div>
      </form>
    </div>
  );
}

function AlbumCrudModal({ editing, onClose, onSaved }: { editing: Album | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(editing?.title || editing?.name || '');
  const [subtitle, setSubtitle] = useState(editing?.subtitle || '');
  const [description, setDescription] = useState(editing?.description || '');
  const [coverUrl, setCoverUrl] = useState(editing?.coverImageUrl || editing?.coverImage || '');
  const [bgColor, setBgColor] = useState(editing?.backgroundColor || '#f2ede4');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const endpoint = editing ? `/albums/${encodeURIComponent(editing.id)}` : '/albums';
      const method = editing ? 'PUT' : 'POST';

      if (file) {
        const compressed = await compressImage(file);
        const fd = new FormData();
        fd.append('title', name.trim());
        fd.append('name', name.trim());
        if (subtitle.trim()) fd.append('subtitle', subtitle.trim());
        if (description.trim()) fd.append('description', description.trim());
        if (bgColor.trim()) fd.append('backgroundColor', bgColor.trim());
        fd.append('file', compressed);
        await apiFetch(endpoint, { method, body: fd });
      } else {
        await apiFetch(endpoint, {
          method,
          body: JSON.stringify({
            title: name.trim(),
            name: name.trim(),
            subtitle: subtitle.trim(),
            description: description.trim(),
            coverImageUrl: coverUrl.trim() || undefined,
            backgroundColor: bgColor.trim() || undefined,
          }),
        });
      }
      toast.success(editing ? 'Álbum actualizado' : 'Álbum creado');
      onSaved();
    } catch (err: any) {
      toast.error(err?.message || 'Error guardando álbum');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={handleSubmit} class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-lg w-full p-6 sm:p-8 space-y-4" onClick={e => e.stopPropagation()}>
        <div class="flex justify-between items-center border-b border-[#f2ede4]/12 pb-3">
          <h3 class="font-display text-2xl">{editing ? 'Editar Álbum' : 'Nuevo Álbum'}</h3>
          <button type="button" onClick={onClose} class="cursor-pointer">✕</button>
        </div>
        <input type="text" required placeholder="Nombre del álbum *" value={name} onInput={e => setName((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <input type="text" placeholder="Subtítulo" value={subtitle} onInput={e => setSubtitle((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <textarea rows={3} placeholder="Descripción" value={description} onInput={e => setDescription((e.target as HTMLTextAreaElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <div class="space-y-2">
          <label class="font-mono-meta text-[#8f877b] block">Portada</label>
          <input type="file" accept="image/*" onChange={e => setFile((e.target as HTMLInputElement).files?.[0] || null)} class="w-full text-xs" />
          <input type="text" placeholder="O URL de portada" value={coverUrl} onInput={e => setCoverUrl((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-xs" />
        </div>
        <div class="flex items-center gap-3">
          <span class="font-mono-meta text-[#8f877b]">Fondo del Álbum:</span>
          <input type="color" value={bgColor} onChange={e => setBgColor((e.target as HTMLInputElement).value)} class="w-8 h-8 cursor-pointer" />
          <input type="text" value={bgColor} onInput={e => setBgColor((e.target as HTMLInputElement).value)} class="w-24 bg-[#0b0a09] border border-[#f2ede4]/20 px-2 py-1 text-xs font-mono" />
        </div>
        <div class="flex justify-end gap-3 pt-3 border-t border-[#f2ede4]/12">
          <button type="button" onClick={onClose} class="px-4 py-2 text-xs uppercase cursor-pointer">Cancelar</button>
          <button type="submit" disabled={saving} class="px-6 py-2 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase cursor-pointer">
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}

function PhysicalStoreConfigModal({
  config,
  onClose,
  onSaved,
}: {
  config: PhysicalStoreConfig;
  onClose: () => void;
  onSaved: (c: PhysicalStoreConfig) => void;
}) {
  const [sectionTitle, setSectionTitle] = useState(config.sectionTitle);
  const [sectionSubtitle, setSectionSubtitle] = useState(config.sectionSubtitle);
  const [whatsappNumber, setWhatsappNumber] = useState(config.whatsappNumber);
  const [isVisible, setIsVisible] = useState(config.isVisible !== false);
  const [bgType, setBgType] = useState<'color' | 'gradient' | 'image'>(config.backgroundStyle?.type || 'color');
  const [bgValue, setBgValue] = useState(config.backgroundStyle?.value || '#11100f');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUploadBg = async (file: File) => {
    setUploading(true);
    try {
      const compressed = await compressImage(file);
      const fd = new FormData();
      fd.append('file', compressed);
      const res = await apiFetch<{ url: string }>('/physical-store/upload-bg', { method: 'POST', body: fd });
      if (res?.url) {
        setBgType('image');
        setBgValue(res.url);
        toast.success('Fondo subido');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Error subiendo fondo');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: PhysicalStoreConfig = {
        sectionTitle,
        sectionSubtitle,
        whatsappNumber: whatsappNumber.replace(/\D/g, ''),
        isVisible,
        backgroundStyle: { type: bgType, value: bgValue },
      };
      const saved = await apiFetch<PhysicalStoreConfig>('/physical-store/config', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      toast.success('Configuración de tienda guardada');
      onSaved(saved);
    } catch (err: any) {
      toast.error(err?.message || 'Error guardando configuración');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={handleSubmit} class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-lg w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-4" onClick={e => e.stopPropagation()}>
        <div class="flex justify-between items-center border-b border-[#f2ede4]/12 pb-3">
          <h3 class="font-display text-2xl">Configurar Tienda Física</h3>
          <button type="button" onClick={onClose} class="cursor-pointer">✕</button>
        </div>

        <input type="text" required value={sectionTitle} onInput={e => setSectionTitle((e.target as HTMLInputElement).value)} placeholder="Título de sección" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <textarea rows={3} value={sectionSubtitle} onInput={e => setSectionSubtitle((e.target as HTMLTextAreaElement).value)} placeholder="Subtítulo" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        <input type="text" value={whatsappNumber} onInput={e => setWhatsappNumber((e.target as HTMLInputElement).value)} placeholder="WhatsApp (solo dígitos, ej: 5492281311917)" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />

        <label class="flex items-center gap-2.5 text-xs cursor-pointer">
          <input type="checkbox" checked={isVisible} onChange={e => setIsVisible((e.target as HTMLInputElement).checked)} class="accent-[#c87d4b]" />
          <span>Sección visible al público</span>
        </label>

        <div class="space-y-2 border-t border-[#f2ede4]/12 pt-3">
          <label class="font-mono-meta text-[#8f877b] block">Tipo de Fondo</label>
          <div class="flex gap-2">
            {(['color', 'gradient', 'image'] as const).map(t => (
              <button key={t} type="button" onClick={() => setBgType(t)} class={`px-3 py-1.5 text-xs uppercase border cursor-pointer ${bgType === t ? 'bg-[#c87d4b] text-[#0b0a09] border-[#c87d4b]' : 'border-[#f2ede4]/20'}`}>
                {t}
              </button>
            ))}
          </div>
          {bgType === 'color' && (
            <div class="flex items-center gap-2">
              <input type="color" value={bgValue.startsWith('#') ? bgValue : '#11100f'} onChange={e => setBgValue((e.target as HTMLInputElement).value)} class="w-9 h-9" />
              <input type="text" value={bgValue} onInput={e => setBgValue((e.target as HTMLInputElement).value)} class="flex-1 bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-xs font-mono" />
            </div>
          )}
          {bgType === 'gradient' && (
            <input type="text" value={bgValue} onInput={e => setBgValue((e.target as HTMLInputElement).value)} placeholder="linear-gradient(135deg, #0b0a09, #1d3935)" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-xs font-mono" />
          )}
          {bgType === 'image' && (
            <div class="space-y-2">
              <input type="file" accept="image/*" onChange={e => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) handleUploadBg(f); }} class="text-xs" />
              <input type="text" value={bgValue} onInput={e => setBgValue((e.target as HTMLInputElement).value)} placeholder="URL de imagen de fondo" class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-xs" />
            </div>
          )}
        </div>

        <div class="flex justify-end gap-3 pt-3 border-t border-[#f2ede4]/12">
          <button type="button" onClick={onClose} class="px-4 py-2 text-xs uppercase cursor-pointer">Cancelar</button>
          <button type="submit" disabled={saving || uploading} class="px-6 py-2 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase cursor-pointer">
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}

function PhysicalPhotoCrudModal({
  editing,
  onClose,
  onSaved,
}: {
  editing: PhysicalPhotoItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(editing?.title || '');
  const [price, setPrice] = useState(String(editing?.price || ''));
  const [currency, setCurrency] = useState(editing?.currency || 'ARS');
  const [status, setStatus] = useState<'ACTIVE' | 'SOLD_OUT' | 'HIDDEN'>(() => {
    if (!editing) return 'ACTIVE';
    if (!editing.isActive) return 'HIDDEN';
    return editing.isSoldOut ? 'SOLD_OUT' : 'ACTIVE';
  });
  const [mpUrl, setMpUrl] = useState(editing?.mercadoPagoUrl || '');
  const [imageUrl, setImageUrl] = useState(editing?.imageUrl || '');
  const [file, setFile] = useState<File | null>(null);
  const [attrs, setAttrs] = useState<CustomAttribute[]>(
    editing?.customAttributes?.length
      ? editing.customAttributes
      : [{ label: 'Tamaño', value: '40x60 cm' }, { label: 'Papel / Soporte', value: 'Algodón Fine Art 308g' }]
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    const numPrice = Number(price);
    if (!title.trim() || !(numPrice > 0)) {
      toast.error('Completá título y precio válido');
      return;
    }
    setSaving(true);
    try {
      const cleanAttrs = attrs.filter(a => a.label.trim() && a.value.trim());
      const isActive = status !== 'HIDDEN';
      const isSoldOut = status === 'SOLD_OUT';
      const endpoint = editing ? `/physical-photos/${encodeURIComponent(editing.id)}` : '/physical-photos';
      const method = editing ? 'PUT' : 'POST';

      if (file) {
        const compressed = await compressImage(file);
        const fd = new FormData();
        fd.append('file', compressed);
        fd.append('title', title.trim());
        fd.append('price', String(numPrice));
        fd.append('currency', currency);
        fd.append('isActive', String(isActive));
        fd.append('isSoldOut', String(isSoldOut));
        if (mpUrl.trim()) fd.append('mercadoPagoUrl', mpUrl.trim());
        fd.append('customAttributesJson', JSON.stringify(cleanAttrs));
        await apiFetch(endpoint, { method, body: fd });
      } else {
        await apiFetch(endpoint, {
          method,
          body: JSON.stringify({
            title: title.trim(),
            price: numPrice,
            currency,
            isActive,
            isSoldOut,
            mercadoPagoUrl: mpUrl.trim() || null,
            imageUrl: imageUrl.trim(),
            customAttributes: cleanAttrs,
          }),
        });
      }
      toast.success(editing ? 'Obra física actualizada' : 'Obra física creada');
      onSaved();
    } catch (err: any) {
      toast.error(err?.message || 'Error guardando obra');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class="fixed inset-0 z-[9995] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={handleSubmit} class="bg-[#141210] text-[#f2ede4] border border-[#f2ede4]/15 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4" onClick={e => e.stopPropagation()}>
        <div class="flex justify-between items-center border-b border-[#f2ede4]/12 pb-3">
          <h3 class="font-display text-2xl">{editing ? 'Editar Obra Física' : 'Nueva Obra Física'}</h3>
          <button type="button" onClick={onClose} class="cursor-pointer">✕</button>
        </div>

        <input type="text" required placeholder="Título de la obra *" value={title} onInput={e => setTitle((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />

        <div class="grid grid-cols-3 gap-3">
          <input type="number" required min="1" placeholder="Precio *" value={price} onInput={e => setPrice((e.target as HTMLInputElement).value)} class="col-span-2 bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
          <input type="text" value={currency} onInput={e => setCurrency((e.target as HTMLInputElement).value)} class="bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-sm" />
        </div>

        <div class="flex gap-2">
          {([
            { id: 'ACTIVE', label: 'Disponible' },
            { id: 'SOLD_OUT', label: 'Agotada' },
            { id: 'HIDDEN', label: 'Oculta' },
          ] as const).map(st => (
            <button key={st.id} type="button" onClick={() => setStatus(st.id)} class={`flex-1 py-2 text-xs uppercase border cursor-pointer ${status === st.id ? 'bg-[#c87d4b] text-[#0b0a09] border-[#c87d4b] font-semibold' : 'border-[#f2ede4]/20'}`}>
              {st.label}
            </button>
          ))}
        </div>

        <input type="text" placeholder="Link manual de Mercado Pago (opcional)" value={mpUrl} onInput={e => setMpUrl((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-xs" />

        <div class="space-y-2">
          <label class="font-mono-meta text-[#8f877b] block">Fotografía de la obra</label>
          <input type="file" accept="image/*" onChange={e => setFile((e.target as HTMLInputElement).files?.[0] || null)} class="text-xs" />
          <input type="text" placeholder="O URL directa" value={imageUrl} onInput={e => setImageUrl((e.target as HTMLInputElement).value)} class="w-full bg-[#0b0a09] border border-[#f2ede4]/20 px-3 py-2 text-xs" />
        </div>

        {/* Dynamic Technical Specs */}
        <div class="space-y-2 border-t border-[#f2ede4]/12 pt-3">
          <div class="flex items-center justify-between">
            <span class="font-mono-meta text-[#c87d4b]">Especificaciones Técnicas</span>
            <button type="button" onClick={() => setAttrs(a => [...a, { label: '', value: '' }])} class="text-xs text-[#c87d4b] cursor-pointer">+ Fila</button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            {PHYSICAL_ATTR_PRESETS.map(p => (
              <button key={p.label} type="button" onClick={() => setAttrs(a => [...a, { label: p.label, value: '' }])} class="px-2 py-1 bg-[#1c1917] border border-[#f2ede4]/15 text-[10px] cursor-pointer">
                + {p.label}
              </button>
            ))}
          </div>
          <div class="space-y-2">
            {attrs.map((row, idx) => (
              <div key={idx} class="flex gap-2">
                <input type="text" placeholder="Campo" value={row.label} onInput={e => setAttrs(a => a.map((x, i) => (i === idx ? { ...x, label: (e.target as HTMLInputElement).value } : x)))} class="w-1/3 bg-[#0b0a09] border border-[#f2ede4]/20 px-2 py-1.5 text-xs" />
                <input type="text" placeholder="Valor" value={row.value} onInput={e => setAttrs(a => a.map((x, i) => (i === idx ? { ...x, value: (e.target as HTMLInputElement).value } : x)))} class="flex-1 bg-[#0b0a09] border border-[#f2ede4]/20 px-2 py-1.5 text-xs" />
                <button type="button" onClick={() => setAttrs(a => a.filter((_, i) => i !== idx))} class="px-2 text-rose-400 cursor-pointer">✕</button>
              </div>
            ))}
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-3 border-t border-[#f2ede4]/12">
          <button type="button" onClick={onClose} class="px-4 py-2 text-xs uppercase cursor-pointer">Cancelar</button>
          <button type="submit" disabled={saving} class="px-6 py-2 bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase cursor-pointer">
            {saving ? 'Guardando...' : 'Guardar Obra'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ==================== PORTFOLIO FREE-FORM ALBUM CANVAS EDITOR ==================== */
function PortfolioCanvasEditor({
  albums,
  onSaved,
  onCancel,
}: {
  albums: Album[];
  onSaved: (updated: Album[]) => void;
  onCancel: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Album[]>(() =>
    albums.map((a, i) => ({
      ...a,
      xPos: a.xPos ?? (i % 3) * 31 + 4,
      yPos: a.yPos ?? Math.floor(i / 3) * 30 + [2, 7, 3][i % 3],
      width: a.width && a.width > 0 ? a.width : 28,
      height: a.height || 360,
      rotation: a.rotation || 0,
      zIndex: a.zIndex || i + 1,
    }))
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const maxZRef = useRef(items.reduce((m, a) => Math.max(m, a.zIndex || 1), 20));

  const bringFront = (id: string) => {
    maxZRef.current += 1;
    const nextZ = maxZRef.current;
    setSelectedId(id);
    setItems(prev => prev.map(a => (a.id === id ? { ...a, zIndex: nextZ } : a)));
  };

  const startDrag = (e: PointerEvent, album: Album) => {
    e.preventDefault();
    e.stopPropagation();
    bringFront(album.id);
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const initX = album.xPos ?? 0;
    const initY = album.yPos ?? 0;
    const widthPct = album.width ?? 28;

    const onMove = (ev: PointerEvent) => {
      const dxPct = ((ev.clientX - startX) / box.width) * 100;
      const dyPct = ((ev.clientY - startY) / box.height) * 100;
      const nx = Math.max(0, Math.min(100 - widthPct, +(initX + dxPct).toFixed(2)));
      const ny = Math.max(0, +(initY + dyPct).toFixed(2));
      setItems(prev => prev.map(a => (a.id === album.id ? { ...a, xPos: nx, yPos: ny } : a)));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResize = (e: PointerEvent, album: Album, handle: TransformHandle) => {
    e.preventDefault();
    e.stopPropagation();
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const startRect = {
      x: ((album.xPos ?? 0) / 100) * box.width,
      y: ((album.yPos ?? 0) / 100) * box.height,
      width: ((album.width ?? 28) / 100) * box.width,
      height: album.height || 360,
      rotation: album.rotation || 0,
    };

    const onMove = (ev: PointerEvent) => {
      const res = calculateResizeTransform(startRect, handle, ev.clientX - startX, ev.clientY - startY, 100, 80, ev.shiftKey);
      const wPct = Math.max(10, Math.min(95, +((res.width / box.width) * 100).toFixed(2)));
      const xPct = Math.max(0, Math.min(100 - wPct, +((res.x / box.width) * 100).toFixed(2)));
      const yPct = Math.max(0, +((res.y / box.height) * 100).toFixed(2));
      setItems(prev => prev.map(a => (a.id === album.id ? { ...a, xPos: xPct, yPos: yPct, width: wPct, height: Math.round(res.height) } : a)));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startRotate = (e: PointerEvent, album: Album) => {
    e.preventDefault();
    e.stopPropagation();
    const el = (e.currentTarget as HTMLElement).closest('[data-canvas-album]') as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const onMove = (ev: PointerEvent) => {
      const deg = calculateRotationAngle(cx, cy, ev.clientX, ev.clientY, ev.shiftKey ? 12 : 4);
      setItems(prev => prev.map(a => (a.id === album.id ? { ...a, rotation: deg } : a)));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const autoCollage = () => {
    setItems(prev =>
      prev.map((a, i) => ({
        ...a,
        xPos: (i % 3) * 31 + 4,
        yPos: Math.floor(i / 3) * 30 + [2, 7, 3][i % 3],
        width: i % 3 === 1 ? 32 : 28,
        rotation: 0,
        zIndex: i + 1,
      }))
    );
  };

  const saveLayout = async () => {
    setSaving(true);
    try {
      const payload = items.map(a => ({
        id: a.id,
        xPos: a.xPos,
        yPos: a.yPos,
        width: a.width,
        height: a.height,
        rotation: a.rotation || 0,
        zIndex: a.zIndex || 1,
      }));
      await apiFetch('/albums/layout', { method: 'PUT', body: JSON.stringify(payload) });
      toast.success('Diseño del lienzo guardado');
      onSaved(items);
    } catch (err: any) {
      toast.error(err?.message || 'Error guardando diseño');
    } finally {
      setSaving(false);
    }
  };

  const maxY = Math.max(0, ...items.map(a => a.yPos ?? 0));
  const minHeight = Math.max(1000, maxY * 14 + 500);

  return (
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-[#141210] text-[#f2ede4] text-xs">
        <span><strong>Modo Edición Canvas:</strong> Arrastrá, rotá o redimensioná cada álbum libremente.</span>
        <div class="flex items-center gap-2">
          <button type="button" onClick={autoCollage} class="px-3 py-1.5 bg-white text-neutral-900 font-semibold uppercase cursor-pointer">
            Auto Collage
          </button>
          <button type="button" onClick={onCancel} class="px-3 py-1.5 border border-[#f2ede4]/25 uppercase cursor-pointer">
            Descartar
          </button>
          <button type="button" disabled={saving} onClick={saveLayout} class="px-4 py-1.5 bg-[#c87d4b] text-[#0b0a09] font-semibold uppercase cursor-pointer">
            {saving ? 'Guardando...' : 'Guardar Layout'}
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        onClick={() => setSelectedId(null)}
        class="relative w-full select-none border-2 border-dashed border-[#c87d4b]/80 bg-[#c87d4b]/[0.03]"
        style={{
          minHeight: `${minHeight}px`,
          backgroundImage: 'radial-gradient(circle, rgba(200,125,75,0.3) 1.2px, transparent 1.2px)',
          backgroundSize: '28px 28px',
        }}
      >
        {items.map(album => {
          const isSel = selectedId === album.id;
          return (
            <div
              key={album.id}
              data-canvas-album
              onClick={e => { e.stopPropagation(); bringFront(album.id); }}
              class="absolute select-none"
              style={{
                left: `${album.xPos ?? 0}%`,
                top: `${album.yPos ?? 0}%`,
                width: `${album.width ?? 28}%`,
                height: `${album.height || 360}px`,
                zIndex: album.zIndex ?? 1,
              }}
            >
              <div
                onPointerDown={e => startDrag(e as any, album)}
                class="cursor-grab active:cursor-grabbing absolute -top-7 left-0 right-0 h-7 bg-neutral-900 text-white flex items-center justify-between px-2.5 z-30 touch-none"
              >
                <span class="text-[10px] font-mono truncate">{album.title || album.name}</span>
                <span class="text-[9px] font-mono text-[#c87d4b]">{album.width}%</span>
              </div>

              <div class="w-full h-full relative" style={{ transform: `rotate(${album.rotation || 0}deg)` }}>
                <div class="w-full h-full overflow-hidden ring-2 ring-[#c87d4b] bg-neutral-900">
                  <img
                    src={optimizePhotographyUrl(album.coverImageUrl || album.coverImage, 900)}
                    alt={album.name}
                    draggable={false}
                    class="w-full h-full object-cover pointer-events-none"
                  />
                </div>

                {isSel && (
                  <>
                    <div class="absolute -top-6 left-1/2 -translate-x-1/2 w-[1.5px] h-6 bg-[#c87d4b]" />
                    <div class="rotate-handle" onPointerDown={e => startRotate(e as any, album)} title="Rotar">↻</div>
                    {(['nw', 'ne', 'se', 'sw', 'n', 's', 'e', 'w'] as TransformHandle[]).map(h => (
                      <div
                        key={h}
                        class={`resize-handle ${h.length === 2 ? 'resize-corner' : 'resize-edge'} resize-${h}`}
                        style={{ cursor: getRotatedCursor(h, album.rotation || 0) }}
                        onPointerDown={e => startResize(e as any, album, h)}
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
  );
}

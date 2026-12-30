import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import type { Album, PhysicalStoreConfig, SiteContent } from '../../lib/types';
import { isAdminAuthenticated, onAuthChange } from '../../lib/auth';
import { toast } from '../../lib/toast';

interface WorkspaceProps {
  initialSiteContent: SiteContent;
  initialAlbums: Album[];
  initialPhysicalConfig: PhysicalStoreConfig;
  initialLoginOpen: boolean;
}

interface Props {
  siteContent: SiteContent;
  albums: Album[];
  physicalConfig: PhysicalStoreConfig;
  autoOpenLogin?: boolean;
}

/**
 * Ultra-light (~1KB) Admin Bootloader.
 * Regular visitors NEVER download AdminWorkspace, drag/canvas editors, or CMS modals.
 * Only dynamically imports AdminWorkspace if already logged in, on /admin or /login, or when a login trigger is clicked.
 */
export default function AdminBootloader({
  siteContent,
  albums,
  physicalConfig,
  autoOpenLogin = false,
}: Props) {
  const [Workspace, setWorkspace] = useState<ComponentType<WorkspaceProps> | null>(null);
  const [openLoginOnMount, setOpenLoginOnMount] = useState(autoOpenLogin);

  const loadWorkspace = (wantLogin: boolean) => {
    if (wantLogin) setOpenLoginOnMount(true);
    if (!Workspace) {
      import('./AdminWorkspace').then(mod => setWorkspace(() => mod.default));
    } else if (wantLogin) {
      window.dispatchEvent(new CustomEvent('juli:open-login-modal'));
    }
  };

  useEffect(() => {
    // Handle Mercado Pago checkout return query params cleanly for visitors
    const params = new URLSearchParams(window.location.search);
    const status = (params.get('status') || params.get('collection_status') || '').toLowerCase();
    if (status === 'approved') {
      toast.success('¡Pago completado con éxito! Muchas gracias por adquirir esta obra de autor.');
    } else if (status === 'pending' || status === 'in_process') {
      toast.info('Tu pago se encuentra pendiente de acreditación en Mercado Pago.');
    } else if (status === 'rejected' || status === 'cancelled') {
      toast.error('El pago no pudo ser completado. Podés intentar nuevamente o coordinar por WhatsApp.');
    }
    if (status) {
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
    }

    const adminDot = document.querySelector('[data-admin-dot]');
    const syncDot = (isAdmin: boolean) => {
      adminDot?.classList.toggle('hidden', !isAdmin);
    };

    const alreadyAdmin = isAdminAuthenticated();
    syncDot(alreadyAdmin);

    if (alreadyAdmin || autoOpenLogin) {
      loadWorkspace(!alreadyAdmin && autoOpenLogin);
    }

    const offAuth = onAuthChange(isAdmin => {
      syncDot(isAdmin);
      if (isAdmin) loadWorkspace(false);
    });

    const onDocClick = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-open-login]')) {
        e.preventDefault();
        loadWorkspace(!isAdminAuthenticated());
      }
    };
    document.addEventListener('click', onDocClick);

    return () => {
      offAuth();
      document.removeEventListener('click', onDocClick);
    };
  }, [Workspace, autoOpenLogin]);

  if (!Workspace) return null;

  return (
    <Workspace
      initialSiteContent={siteContent}
      initialAlbums={albums}
      initialPhysicalConfig={physicalConfig}
      initialLoginOpen={openLoginOnMount}
    />
  );
}

import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import type { Album, PhysicalStoreConfig, SiteContent } from '../../lib/types';
import { isAdminAuthenticated, onAuthChange } from '../../lib/auth';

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

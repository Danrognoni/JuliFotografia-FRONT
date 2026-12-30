import {
  defaultAlbums,
  defaultPhysicalPhotos,
  defaultPhysicalStoreConfig,
  defaultSiteContent,
} from '../defaults';
import {
  dbGetAlbumById,
  dbGetAlbums,
  dbGetPhysicalPhotos,
  dbGetPhysicalStoreConfig,
  dbGetSiteContent,
} from './d1';
import type { Album, PhysicalPhotoItem, PhysicalStoreConfig, SiteContent } from '../types';

function extractDB(locals?: any): D1Database | null {
  return locals?.runtime?.env?.DB || null;
}

export async function fetchSiteContentSSR(locals?: any): Promise<SiteContent> {
  const db = extractDB(locals);
  if (db) {
    try {
      return await dbGetSiteContent(db);
    } catch {
      // Fall back safely
    }
  }
  return { ...defaultSiteContent };
}

export async function fetchAlbumsSSR(locals?: any): Promise<Album[]> {
  const db = extractDB(locals);
  if (db) {
    try {
      const list = await dbGetAlbums(db);
      if (list.length > 0) return list;
    } catch {
      // Fall back safely
    }
  }
  return defaultAlbums;
}

export async function fetchAlbumByIdSSR(id: string, locals?: any): Promise<Album | null> {
  const db = extractDB(locals);
  if (db) {
    try {
      const found = await dbGetAlbumById(db, id);
      if (found) return found;
    } catch {
      // Fall back safely
    }
  }
  const fallback = defaultAlbums.find(
    a => a.id.toLowerCase() === id.toLowerCase() || (a.name || '').toLowerCase() === id.toLowerCase()
  );
  return fallback || null;
}

export async function fetchPhysicalStoreConfigSSR(locals?: any): Promise<PhysicalStoreConfig> {
  const db = extractDB(locals);
  if (db) {
    try {
      return await dbGetPhysicalStoreConfig(db);
    } catch {
      // Fall back safely
    }
  }
  return { ...defaultPhysicalStoreConfig };
}

export async function fetchPhysicalPhotosSSR(locals?: any): Promise<PhysicalPhotoItem[]> {
  const db = extractDB(locals);
  if (db) {
    try {
      return await dbGetPhysicalPhotos(db, false);
    } catch {
      // Fall back safely
    }
  }
  return defaultPhysicalPhotos;
}

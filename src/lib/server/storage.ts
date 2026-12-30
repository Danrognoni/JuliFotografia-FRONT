import { sha1Hex, validateImageMagicBytes } from './crypto';

export interface CloudinaryEnv {
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
}

export function isCloudinaryConfigured(env: CloudinaryEnv): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME?.trim() &&
    env.CLOUDINARY_API_KEY?.trim() &&
    env.CLOUDINARY_API_SECRET?.trim()
  );
}

export async function uploadImageToCloudinary(
  file: File,
  subfolder: string,
  env: CloudinaryEnv
): Promise<string> {
  if (file.size === 0) {
    throw new Error('El archivo está vacío.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('El archivo supera el límite de 15MB.');
  }

  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  if (!validateImageMagicBytes(bytes)) {
    throw new Error('Tipo de archivo no permitido. Solo se aceptan imágenes JPG, PNG, WebP, GIF o AVIF.');
  }

  if (!isCloudinaryConfigured(env)) {
    throw new Error(
      'Faltan las credenciales de Cloudinary en Cloudflare (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET). También podés pegar una URL directa.'
    );
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const params: Record<string, string> = {
    fetch_format: 'auto',
    quality: 'auto',
    timestamp,
  };
  if (subfolder.trim()) {
    params.folder = subfolder.trim();
  }

  const toSign =
    Object.keys(params)
      .sort()
      .map(k => `${k}=${params[k]}`)
      .join('&') + env.CLOUDINARY_API_SECRET!.trim();
  const signature = await sha1Hex(toSign);

  const fd = new FormData();
  fd.append('file', new Blob([bytes], { type: file.type || 'image/jpeg' }), file.name || 'upload.jpg');
  for (const [k, v] of Object.entries(params)) fd.append(k, v);
  fd.append('api_key', env.CLOUDINARY_API_KEY!.trim());
  fd.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME!.trim()}/auto/upload`;
  const res = await fetch(endpoint, { method: 'POST', body: fd });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Error al subir imagen a Cloudinary (${res.status}): ${text}`);
  }
  const parsed = JSON.parse(text) as { secure_url?: string; url?: string };
  const url = parsed.secure_url || parsed.url;
  if (!url) throw new Error('Cloudinary no devolvió una URL pública.');
  return url;
}

export async function deleteImageFromCloudinary(fileUrl: string, env: CloudinaryEnv): Promise<void> {
  if (!fileUrl || !fileUrl.includes('cloudinary.com') || !isCloudinaryConfigured(env)) return;
  const idx = fileUrl.indexOf('/upload/');
  if (idx === -1) return;
  let rest = fileUrl.slice(idx + '/upload/'.length);
  while (/^(c_|w_|h_|q_|f_)/.test(rest)) {
    const slash = rest.indexOf('/');
    if (slash === -1) break;
    rest = rest.slice(slash + 1);
  }
  if (/^v\d+\//.test(rest)) {
    rest = rest.slice(rest.indexOf('/') + 1);
  }
  const dot = rest.lastIndexOf('.');
  if (dot > 0) rest = rest.slice(0, dot);
  if (!rest) return;

  const timestamp = String(Math.floor(Date.now() / 1000));
  const sig = await sha1Hex(`public_id=${rest}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET!.trim()}`);
  const body = new URLSearchParams({
    public_id: rest,
    timestamp,
    api_key: env.CLOUDINARY_API_KEY!.trim(),
    signature: sig,
  });
  await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME!.trim()}/image/destroy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  }).catch(() => {});
}

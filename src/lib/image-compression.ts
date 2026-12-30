const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|bmp|avif)$/i;

export interface CompressionOptions {
  maxDimension?: number;
  quality?: number;
  outputType?: string;
}

export async function compressImage(file: File, options: CompressionOptions = {}): Promise<File> {
  const { maxDimension = 2048, quality = 0.82, outputType = 'image/jpeg' } = options;

  if (!file.type.startsWith('image/') && !ALLOWED_EXTENSIONS.test(file.name)) {
    throw new Error(`Formato de archivo no soportado: ${file.name}`);
  }

  return new Promise<File>((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
      const outName = `${baseName}.jpg`;

      canvas.toBlob(
        blob => {
          if (blob && blob.size > 0) {
            resolve(new File([blob], outName, { type: outputType, lastModified: Date.now() }));
          } else {
            resolve(file);
          }
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

export async function compressImages(
  files: File[],
  options?: CompressionOptions,
  onProgress?: (completed: number, total: number) => void
): Promise<File[]> {
  const result: File[] = [];
  for (let i = 0; i < files.length; i++) {
    const compressed = await compressImage(files[i], options);
    result.push(compressed);
    onProgress?.(i + 1, files.length);
  }
  return result;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_DIMENSION = 1600;
const TARGET_COMPRESSED_BYTES = 1.5 * 1024 * 1024; // ~1.5 MB target

export function validateChatImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return `${file.name}: Only JPEG, PNG, and WebP images are supported.`;
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    return `${file.name}: Image must be 15 MB or smaller.`;
  }
  return null;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to read ${file.name}`));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Resizes and compresses a chat image client-side (max 1600x1600, never upscaling,
 * targeting ~1-2 MB) using native browser Canvas without external dependencies.
 */
export async function compressChatImage(file: File): Promise<File> {
  const img = await loadImageElement(file);
  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;

  if (!origWidth || !origHeight) {
    return file;
  }

  const maxSide = Math.max(origWidth, origHeight);
  const scale = maxSide > MAX_DIMENSION ? MAX_DIMENSION / maxSide : 1;
  const targetWidth = Math.max(1, Math.round(origWidth * scale));
  const targetHeight = Math.max(1, Math.round(origHeight * scale));

  // If already within dimensions and target size, keep original file untouched
  if (scale === 1 && file.size <= TARGET_COMPRESSED_BYTES) {
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Use WebP for PNGs that need size reduction (preserves transparency), otherwise JPEG/WebP
  const outputMime =
    file.type === "image/webp" || file.type === "image/png" ? "image/webp" : "image/jpeg";
  const outputExt = outputMime === "image/webp" ? "webp" : "jpg";

  const qualities = [0.85, 0.72, 0.6];
  let bestBlob: Blob | null = null;

  for (const q of qualities) {
    const blob = await canvasToBlob(canvas, outputMime, q);
    if (!blob) continue;
    bestBlob = blob;
    if (blob.size <= TARGET_COMPRESSED_BYTES) {
      break;
    }
  }

  if (!bestBlob) return file;

  // Keep original if compression did not reduce size and dimensions didn't need shrinking
  if (scale === 1 && bestBlob.size >= file.size) {
    return file;
  }

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  return new File([bestBlob], `${baseName}.${outputExt}`, {
    type: outputMime,
    lastModified: Date.now(),
  });
}

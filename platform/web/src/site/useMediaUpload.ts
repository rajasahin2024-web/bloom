/**
 * useMediaUpload — optimized CMS image uploads.
 *
 * The browser first normalizes PNG/JPEG input to web-sized WebP (max 1800px)
 * so large photos do not travel over the network unnecessarily. The API is
 * still authoritative: it decodes, re-encodes and stores WebP in the configured
 * R2 bucket only, with no local-disk fallback.
 */
import { apiFetch } from "@/lib/api";

export interface CmsMediaOut {
  id: string;
  storage_key: string;
  url: string;
  filename: string;
  alt_text: string | null;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

const MAX_SOURCE_BYTES = 8 * 1024 * 1024;
const TARGET_BYTES = 512 * 1024;
const MAX_DIMENSION = 1800;
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp"]);

function readFileAsDataURL(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("WebP conversion failed."))),
      "image/webp",
      quality,
    );
  });
}

async function decodeImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not decode the image."));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function toOptimizedWebP(file: File): Promise<Blob> {
  if (typeof document === "undefined") return file;
  const source = await decodeImage(file);
  const width = "width" in source ? source.width : 0;
  const height = "height" in source ? source.height : 0;
  if (!width || !height) throw new Error("Could not decode the image.");

  const baseScale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
  for (const scaleStep of [1, 0.85, 0.7, 0.55]) {
    const scale = baseScale * scaleStep;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.84, 0.78, 0.7, 0.62]) {
      const blob = await canvasToBlob(canvas, quality);
      if (blob.size <= TARGET_BYTES) return blob;
    }
  }
  // The API runs a final server-side ladder and returns a clear error if the
  // image still cannot fit the media budget.
  const canvas = document.createElement("canvas");
  const scale = baseScale * 0.55;
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvasToBlob(canvas, 0.62);
}

/**
 * Upload one image file to the CMS media store and return the created
 * media row. The URL-only `useMediaUpload` hook wraps this for site
 * editor callers that just need the `src`.
 */
export async function uploadMediaFile(
  token: string,
  file: File,
): Promise<CmsMediaOut> {
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("File is too large — keep the source image under 8MB.");
  }
  if (!ALLOWED.has(file.type)) {
    throw new Error("Only PNG, JPEG and WebP images are allowed.");
  }
  const optimized = await toOptimizedWebP(file);
  const dataUrl = await readFileAsDataURL(optimized);
  const webpName = file.name.replace(/\.[^.]+$/, "") + ".webp";
  const { data } = await apiFetch<CmsMediaOut>("/api/cms/media/upload", {
    method: "POST",
    token,
    body: { filename: webpName, mime_type: "image/webp", data_url: dataUrl },
  });
  return data;
}

export function useMediaUpload(token: string) {
  return async (file: File): Promise<string> => {
    const media = await uploadMediaFile(token, file);
    return media.url;
  };
}

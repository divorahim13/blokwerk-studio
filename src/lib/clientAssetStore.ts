"use client";

export interface LocalMediaItem {
  id: string;
  url: string;
  title: string;
  dataUrl: string;
  createdAt: string;
}

const STORAGE_KEY = "bw_uploaded_media_v1";

export function readLocalMediaLibrary(): LocalMediaItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalMediaItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function resolveLocalMediaDataUrl(url: string): string | null {
  if (!url.startsWith("/api/assets/")) return null;
  const list = readLocalMediaLibrary();
  return list.find((m) => m.url === url)?.dataUrl ?? null;
}

export function saveLocalMediaItem(item: LocalMediaItem): LocalMediaItem[] {
  if (typeof window === "undefined") return [item];
  const existing = readLocalMediaLibrary().filter((m) => m.url !== item.url);
  const next = [item, ...existing].slice(0, 14);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors cleanly
  }
  return next;
}

export async function compressImageFile(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read file"));
    };
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });

  if (typeof document === "undefined") return rawDataUrl;

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1080;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const out = canvas.toDataURL("image/webp", 0.78);
      if (out.startsWith("data:image/webp")) {
        resolve(out);
      } else {
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

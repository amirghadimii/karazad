export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export type AllowedUploadType = {
  ext: "jpg" | "png" | "webp" | "pdf";
  mime: string;
};

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "pdf"]);

export function detectFileTypeFromBytes(
  bytes: Uint8Array
): AllowedUploadType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ext: "png", mime: "image/png" };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  ) {
    return { ext: "pdf", mime: "application/pdf" };
  }
  return null;
}

export function validateUploadFile(
  filename: string,
  bytes: Uint8Array
): { ok: true; detected: AllowedUploadType } | { ok: false; error: string } {
  if (bytes.length === 0) {
    return { ok: false, error: "فایل خالی قابل آپلود نیست." };
  }
  if (bytes.length > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "حجم فایل نباید بیشتر از ۵ مگابایت باشد." };
  }

  const ext = filename.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: "فقط فایل‌های jpg، png، webp و pdf مجاز هستند.",
    };
  }

  const detected = detectFileTypeFromBytes(bytes);
  if (!detected) {
    return {
      ok: false,
      error: "محتوای فایل با فرمت مجاز (jpg/png/webp/pdf) مطابقت ندارد.",
    };
  }

  const normalizedExt = ext === "jpeg" ? "jpg" : ext;
  if (normalizedExt !== detected.ext) {
    return {
      ok: false,
      error: "پسوند فایل با نوع واقعی فایل همخوانی ندارد.",
    };
  }

  return { ok: true, detected };
}

export function isSafeAttachmentUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/api/uploads/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}

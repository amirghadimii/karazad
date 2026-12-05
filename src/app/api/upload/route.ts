import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { uploadChunks, uploads } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { consumeRateLimit } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES, validateUploadFile } from "@/lib/upload";

const CHUNK_SIZE = 384 * 1024; // 384 KB raw -> ~512 KB base64 (safe for D1 row limits)
const UPLOAD_LIMIT = 10;
const UPLOAD_WINDOW_MS = 10 * 60 * 1000;
const MAX_USER_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB per user
const MAX_USER_UPLOAD_FILES = 20;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
  }

  const rate = await consumeRateLimit(
    `upload:${user.id}`,
    UPLOAD_LIMIT,
    UPLOAD_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "تعداد درخواست‌های آپلود شما بیش از حد مجاز است. لطفاً چند دقیقه دیگر دوباره تلاش کنید.",
      },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "فایلی ارسال نشده است." }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "حجم فایل نباید بیشتر از ۵ مگابایت باشد." },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const check = validateUploadFile(file.name, bytes);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const db = await getDb();
    const [usage] = await db
      .select({
        fileCount: sql<number>`count(*)`,
        totalBytes: sql<number>`coalesce(sum(${uploads.size}), 0)`,
      })
      .from(uploads)
      .where(eq(uploads.userId, user.id));

    const fileCount = Number(usage?.fileCount ?? 0);
    const totalBytes = Number(usage?.totalBytes ?? 0);

    if (fileCount >= MAX_USER_UPLOAD_FILES) {
      return NextResponse.json(
        { error: "سقف تعداد فایل‌های آپلودشده (۲۰ فایل) تکمیل شده است." },
        { status: 413 }
      );
    }

    if (totalBytes + bytes.length > MAX_USER_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "سقف فضای آپلود شما (۵۰ مگابایت) تکمیل شده است." },
        { status: 413 }
      );
    }

    const uploadId = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    const chunkInserts = [];
    let chunkIndex = 0;
    for (let offset = 0; offset < bytes.length; offset += CHUNK_SIZE) {
      const slice = bytes.subarray(offset, offset + CHUNK_SIZE);
      chunkInserts.push(
        db.insert(uploadChunks).values({
          id: crypto.randomUUID(),
          uploadId,
          chunkIndex,
          data: bytesToBase64(slice),
        })
      );
      chunkIndex += 1;
    }

    await db.batch([
      db.insert(uploads).values({
        id: uploadId,
        userId: user.id,
        filename: file.name,
        mimeType: check.detected.mime,
        size: bytes.length,
        createdAt,
      }),
      ...chunkInserts,
    ]);

    return NextResponse.json(
      {
        id: uploadId,
        url: `/api/uploads/${uploadId}`,
        filename: file.name,
        mimeType: check.detected.mime,
        size: bytes.length,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "خطا در آپلود فایل." }, { status: 500 });
  }
}

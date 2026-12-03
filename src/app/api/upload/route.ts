import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { uploadChunks, uploads } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, validateUploadFile } from "@/lib/upload";

const CHUNK_SIZE = 384 * 1024; // 384 KB raw -> ~512 KB base64 (safe for D1 row limits)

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

    const uploadId = crypto.randomUUID();
    const db = await getDb();
    await db.insert(uploads).values({
      id: uploadId,
      userId: user.id,
      filename: file.name,
      mimeType: check.detected.mime,
      size: bytes.length,
      createdAt: new Date().toISOString(),
    });

    let chunkIndex = 0;
    for (let offset = 0; offset < bytes.length; offset += CHUNK_SIZE) {
      const slice = bytes.subarray(offset, offset + CHUNK_SIZE);
      await db.insert(uploadChunks).values({
        id: crypto.randomUUID(),
        uploadId,
        chunkIndex,
        data: bytesToBase64(slice),
      });
      chunkIndex += 1;
    }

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

import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { uploadChunks, uploads } from "@/db/schema";

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = await getDb();
    const [upload] = await db
      .select()
      .from(uploads)
      .where(eq(uploads.id, id))
      .limit(1);

    if (!upload) {
      return NextResponse.json({ error: "فایل یافت نشد." }, { status: 404 });
    }

    const chunks = await db
      .select()
      .from(uploadChunks)
      .where(eq(uploadChunks.uploadId, id))
      .orderBy(asc(uploadChunks.chunkIndex));

    const decoded = chunks.map((c) => base64ToBytes(c.data));
    const totalLen = decoded.reduce((sum, arr) => sum + arr.length, 0);
    const combined = new Uint8Array(totalLen);
    let offset = 0;
    for (const part of decoded) {
      combined.set(part, offset);
      offset += part.length;
    }

    return new Response(combined, {
      status: 200,
      headers: {
        "Content-Type": upload.mimeType,
        "Content-Length": String(combined.length),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    return apiErrorResponse("GET /api/uploads/[id]/route.ts", err);
  }
}

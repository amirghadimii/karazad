import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { enforceActionRateLimit } from "@/lib/rate-limit";

// Phase 5 — the logged-in user edits ONLY their own profile.
// Avatar must be an internal upload URL (from POST /api/upload) or empty
// to clear it; external URLs are rejected so no foreign image can be
// injected into profile pages.
export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }
    const limited = await enforceActionRateLimit(user.id);
    if (limited) return limited;

    const body = (await request.json()) as {
      name?: string;
      title?: string;
      bio?: string;
      city?: string;
      skills?: string[];
      avatar?: string | null;
    };

    const updates: Partial<typeof users.$inferInsert> = {};

    if (body.name !== undefined) {
      const name = body.name.trim();
      if (name.length < 2 || name.length > 80) {
        return NextResponse.json(
          { error: "نام باید بین ۲ تا ۸۰ کاراکتر باشد." },
          { status: 400 }
        );
      }
      updates.name = name;
    }
    if (body.title !== undefined) {
      const title = body.title.trim();
      if (title.length > 120) {
        return NextResponse.json(
          { error: "عنوان شغلی حداکثر ۱۲۰ کاراکتر می‌تواند باشد." },
          { status: 400 }
        );
      }
      updates.title = title || null;
    }
    if (body.bio !== undefined) {
      const bio = body.bio.trim();
      if (bio.length > 2000) {
        return NextResponse.json(
          { error: "درباره من حداکثر ۲۰۰۰ کاراکتر می‌تواند باشد." },
          { status: 400 }
        );
      }
      updates.bio = bio || null;
    }
    if (body.city !== undefined) {
      const city = body.city.trim();
      if (city.length > 60) {
        return NextResponse.json(
          { error: "نام شهر حداکثر ۶۰ کاراکتر می‌تواند باشد." },
          { status: 400 }
        );
      }
      updates.city = city || null;
    }
    if (body.skills !== undefined) {
      if (!Array.isArray(body.skills)) {
        return NextResponse.json({ error: "مهارت‌ها باید لیست باشند." }, { status: 400 });
      }
      const skills = body.skills
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 30);
      if (skills.some((s) => s.length > 50)) {
        return NextResponse.json(
          { error: "هر مهارت حداکثر ۵۰ کاراکتر می‌تواند باشد." },
          { status: 400 }
        );
      }
      updates.skills = JSON.stringify(skills);
    }
    if (body.avatar !== undefined) {
      if (body.avatar === null || body.avatar === "") {
        updates.avatar = null;
      } else if (
        typeof body.avatar === "string" &&
        body.avatar.startsWith("/api/uploads/")
      ) {
        updates.avatar = body.avatar;
      } else {
        return NextResponse.json(
          { error: "آواتار فقط از طریق آپلود تصویر در همین سامانه قابل تنظیم است." },
          { status: 400 }
        );
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "هیچ تغییری ارسال نشده است." }, { status: 400 });
    }

    const db = await getDb();
    await db.update(users).set(updates).where(eq(users.id, user.id));

    return NextResponse.json({ ok: true, ...updates });
  } catch (err) {
    return apiErrorResponse("PATCH /api/profile/route.ts", err);
  }
}

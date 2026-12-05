import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-error";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { proposals, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { enforceActionRateLimit } from "@/lib/rate-limit";

// Phase 5 — the proposal owner edits or withdraws their own proposal.
// Rules: only while the project is open AND the proposal is still pending.
// Withdrawing never deletes the row: it marks status "withdrawn".
async function loadOwnedPendingProposal(
  proposalId: string,
  userId: string
) {
  const db = await getDb();
  const [proposal] = await db
    .select()
    .from(proposals)
    .where(eq(proposals.id, proposalId))
    .limit(1);

  if (!proposal) {
    return { db, proposal: null, project: null, error: { status: 404, message: "پیشنهاد یافت نشد." } };
  }
  if (proposal.freelancerId !== userId) {
    return { db, proposal: null, project: null, error: { status: 403, message: "فقط صاحب پیشنهاد می‌تواند آن را ویرایش یا پس بگیرد." } };
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, proposal.projectId))
    .limit(1);

  if (!project || project.status !== "open" || proposal.status !== "pending") {
    return {
      db,
      proposal: null,
      project: null,
      error: {
        status: 409,
        message: "ویرایش یا پس‌گرفتن پیشنهاد فقط تا زمانی ممکن است که پروژه باز و پیشنهاد در انتظار پاسخ باشد.",
      },
    };
  }

  return { db, proposal, project, error: null };
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }
    const limited = await enforceActionRateLimit(user.id);
    if (limited) return limited;

    const { id: proposalId } = await params;
    const { db, proposal, error } = await loadOwnedPendingProposal(
      proposalId,
      user.id
    );
    if (error || !proposal) {
      return NextResponse.json({ error: error?.message }, { status: error?.status });
    }

    const body = (await request.json()) as {
      amount?: number;
      durationDays?: number;
      message?: string;
    };

    const updates: Partial<typeof proposals.$inferInsert> = {};
    if (body.amount !== undefined) {
      if (!Number.isFinite(body.amount) || body.amount <= 0) {
        return NextResponse.json(
          { error: "مبلغ توافقی باید بزرگ‌تر از صفر باشد." },
          { status: 400 }
        );
      }
      updates.amount = Math.floor(body.amount);
    }
    if (body.durationDays !== undefined) {
      if (!Number.isFinite(body.durationDays) || body.durationDays <= 0) {
        return NextResponse.json(
          { error: "مدت تحویل باید بزرگ‌تر از صفر باشد." },
          { status: 400 }
        );
      }
      updates.durationDays = Math.floor(body.durationDays);
    }
    if (body.message !== undefined) {
      if (!body.message.trim()) {
        return NextResponse.json(
          { error: "متن پیشنهاد نمی‌تواند خالی باشد." },
          { status: 400 }
        );
      }
      updates.message = body.message.trim();
    }
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "هیچ تغییری ارسال نشده است." }, { status: 400 });
    }

    await db
      .update(proposals)
      .set(updates)
      .where(eq(proposals.id, proposal.id));

    return NextResponse.json({ ok: true, id: proposal.id, status: "pending", ...updates });
  } catch (err) {
    return apiErrorResponse("PATCH /api/proposals/[id]/route.ts", err);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید." }, { status: 401 });
    }
    const limited = await enforceActionRateLimit(user.id);
    if (limited) return limited;

    const { id: proposalId } = await params;
    const { db, proposal, error } = await loadOwnedPendingProposal(
      proposalId,
      user.id
    );
    if (error || !proposal) {
      return NextResponse.json({ error: error?.message }, { status: error?.status });
    }

    await db
      .update(proposals)
      .set({ status: "withdrawn" })
      .where(eq(proposals.id, proposal.id));

    return NextResponse.json({ ok: true, id: proposal.id, status: "withdrawn" });
  } catch (err) {
    return apiErrorResponse("DELETE /api/proposals/[id]/route.ts", err);
  }
}

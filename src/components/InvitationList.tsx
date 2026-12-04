"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export type InvitationView = {
  id: string;
  message: string;
  status: string;
  createdAt: string;
  projectId: string;
  projectTitle: string;
  projectStatus: string;
  otherName: string;
};

function statusLabel(status: string) {
  if (status === "accepted") return "پذیرفته‌شده";
  if (status === "rejected") return "ردشده";
  return "در انتظار پاسخ";
}

export default function InvitationList({
  invitations,
  viewerRole,
}: {
  invitations: InvitationView[];
  viewerRole: string;
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleAction(invitationId: string, action: "accept" | "reject") {
    setError("");
    setLoadingId(invitationId);
    try {
      const res = await fetch(`/api/invitations/${invitationId}/${action}`, {
        method: "POST",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ثبت پاسخ");
        return;
      }
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 rounded-[10px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-medium">
          {error}
        </div>
      )}
      {invitations.map((inv) => (
        <div
          key={inv.id}
          className="p-3.5 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] space-y-2"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <Link
              href={`/projects/${inv.projectId}`}
              className="font-bold text-[var(--ink)] hover:text-[var(--brand)] truncate"
            >
              {inv.projectTitle}
            </Link>
            <span className="shrink-0 font-bold text-[var(--muted)]">
              {statusLabel(inv.status)}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] leading-6 line-clamp-2">
            {inv.message}
          </p>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
            <span>
              {viewerRole === "freelancer" ? "از طرف: " : "به فریلنسر: "}
              {inv.otherName}
            </span>
            <span>{new Date(inv.createdAt).toLocaleDateString("fa-IR")}</span>
          </div>
          {viewerRole === "freelancer" && inv.status === "pending" && (
            <div className="flex items-center gap-2 pt-1">
              <button
                disabled={loadingId === inv.id}
                onClick={() => handleAction(inv.id, "accept")}
                className="h-10 px-4 rounded-[8px] bg-[#0F4C5C] text-white text-xs font-bold disabled:opacity-50"
              >
                پذیرفتن دعوت
              </button>
              <button
                disabled={loadingId === inv.id}
                onClick={() => handleAction(inv.id, "reject")}
                className="h-10 px-4 rounded-[8px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-bold disabled:opacity-50"
              >
                رد کردن
              </button>
            </div>
          )}
          {viewerRole === "freelancer" &&
            inv.status === "accepted" &&
            inv.projectStatus === "in_progress" && (
              <Link
                href={`/workspace/${inv.projectId}`}
                className="inline-flex h-10 px-4 items-center rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold"
              >
                ورود به میزکار پروژه
              </Link>
            )}
        </div>
      ))}
    </div>
  );
}

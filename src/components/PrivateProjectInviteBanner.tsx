"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PrivateProjectInviteBanner({
  invitationId,
  projectTitle,
}: {
  invitationId: string;
  projectTitle: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [answered, setAnswered] = useState<"accepted" | "rejected" | null>(null);

  async function handleAction(action: "accept" | "reject") {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/invitations/${invitationId}/${action}`, {
        method: "POST",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ثبت پاسخ");
        return;
      }
      setAnswered(action === "accept" ? "accepted" : "rejected");
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  if (answered) {
    return (
      <div className="p-4 rounded-[12px] bg-[#16A34A]/10 text-[#15803D] text-sm font-medium leading-7 border border-[#16A34A]/20">
        {answered === "accepted"
          ? "دعوت را پذیرفتید؛ توافق ثبت شد و میزکار پروژه باز شد."
          : "دعوت رد شد."}
      </div>
    );
  }

  return (
    <div className="p-5 rounded-[16px] bg-[var(--surface)] border border-[var(--border)] shadow-editorial space-y-3">
      <h2 className="font-bold text-base text-[var(--ink)]">دعوت به پروژه خصوصی</h2>
      <p className="text-sm text-[var(--muted)] leading-7">
        این پروژه خصوصی برای شما تعریف شده است: «{projectTitle}». با پذیرفتن
        دعوت، توافق ثبت می‌شود و پروژه به مرحله انجام می‌رسد.
      </p>
      {error && (
        <div className="p-3 rounded-[10px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-medium">
          {error}
        </div>
      )}
      <div className="flex items-center gap-2">
        <button
          disabled={loading}
          onClick={() => handleAction("accept")}
          className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold disabled:opacity-50"
        >
          پذیرفتن دعوت و شروع همکاری
        </button>
        <button
          disabled={loading}
          onClick={() => handleAction("reject")}
          className="h-11 px-4 rounded-[8px] bg-[#DC2626]/10 text-[#DC2626] text-sm font-bold disabled:opacity-50"
        >
          رد کردن
        </button>
      </div>
    </div>
  );
}

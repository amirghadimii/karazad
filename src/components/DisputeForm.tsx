"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Phase 5 — a project party files a dispute (reason + optional evidence)
// via the existing POST /api/projects/[id]/disputes. The API locks the
// project (status "disputed"); the form hides once a dispute is open.
export default function DisputeForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [evidence, setEvidence] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setError("");
    if (!reason.trim()) {
      setError("دلیل اختلاف الزامی است.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/disputes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: reason.trim(),
          evidence: evidence.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 409) {
        setError("برای این پروژه یک اختلاف باز ثبت شده است.");
        return;
      }
      if (!res.ok) {
        setError(data.error || "خطا در ثبت اختلاف");
        return;
      }
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
      <div className="space-y-1">
        <h2 className="font-bold text-base text-[var(--ink)]">ثبت اختلاف</h2>
        <p className="text-xs text-[var(--muted)] leading-6">
          اگر در تحویل یا کیفیت کار به توافق نرسیدید، اختلاف ثبت کنید. با ثبت
          اختلاف، پروژه قفل می‌شود و مدیر سامانه آن را بررسی می‌کند. اختلاف
          فقط درباره تحویل و کیفیت کار است؛ تسویه مالی خارج از سامانه است.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ink)]">
            دلیل اختلاف
          </label>
          <textarea
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="مشکل را دقیق بنویسید؛ مثلاً تحویل با توضیحات پروژه مطابقت ندارد..."
            className="w-full p-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[var(--ink)]">
            مدرک یا توضیح تکمیلی{" "}
            <span className="text-[var(--muted)] font-normal">(اختیاری)</span>
          </label>
          <input
            type="text"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            placeholder="لینک فایل یا توضیح بیشتر"
            className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)]"
          />
        </div>

        {error && (
          <div className="p-3 rounded-[8px] bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {confirming && (
          <div className="p-3 rounded-[8px] bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-xs font-medium text-[#0F172A]">
            با ثبت اختلاف، پروژه قفل می‌شود و تا بررسی مدیر نمی‌توانید پیام یا
            تحویل جدید ثبت کنید. ادامه می‌دهید؟
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || (confirming && !reason.trim())}
            className="h-11 px-6 rounded-[8px] bg-[#DC2626] text-white text-sm font-bold disabled:opacity-50"
          >
            {loading
              ? "در حال ثبت..."
              : confirming
                ? "بله، اختلاف را ثبت کن"
                : "ثبت اختلاف"}
          </button>
          {confirming && (
            <button
              type="button"
              disabled={loading}
              onClick={() => setConfirming(false)}
              className="h-11 px-5 rounded-[8px] border border-[var(--border)] text-sm font-bold disabled:opacity-50"
            >
              انصراف
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

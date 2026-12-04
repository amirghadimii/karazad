"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, X } from "lucide-react";

export type OpenProjectOption = {
  id: string;
  title: string;
};

export default function InviteFreelancerDialog({
  freelancerId,
  freelancerName,
  isLoggedIn,
  isEmployer,
  openProjects,
  wide,
}: {
  freelancerId: string;
  freelancerName: string;
  isLoggedIn: boolean;
  isEmployer: boolean;
  openProjects: OpenProjectOption[];
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(
    openProjects[0]?.id || ""
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const buttonClass =
    "h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 shrink-0" +
    (wide ? " w-full" : "");

  if (!isLoggedIn) {
    return (
      <Link href="/auth/login" className={buttonClass}>
        <Send className="w-4 h-4" />
        دعوت به پروژه
      </Link>
    );
  }

  if (!isEmployer) {
    return null;
  }

  async function handleSubmit() {
    setError("");
    if (!selectedProjectId) {
      setError("یک پروژه باز انتخاب کنید.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${selectedProjectId}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ freelancerId, message }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ارسال دعوت");
        return;
      }
      setDone(true);
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  function close() {
    setOpen(false);
    setDone(false);
    setError("");
    setMessage("");
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonClass}>
        <Send className="w-4 h-4" />
        دعوت به پروژه
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={close}
        >
          <div
            className="w-full max-w-[480px] bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-[var(--ink)]">
                دعوت {freelancerName} به پروژه
              </h3>
              <button
                type="button"
                onClick={close}
                aria-label="بستن"
                className="p-1.5 rounded-[8px] text-[var(--muted)] hover:bg-[var(--surface-muted)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {done ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[12px] bg-[#16A34A]/10 text-[#15803D] text-sm font-medium leading-7">
                  دعوت با موفقیت ارسال شد. فریلنسر دعوت را در داشبورد خود
                  می‌بیند و می‌تواند آن را بپذیرد یا رد کند.
                </div>
                <button
                  type="button"
                  onClick={close}
                  className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold"
                >
                  بستن
                </button>
              </div>
            ) : openProjects.length === 0 ? (
              <div className="space-y-4">
                <p className="text-sm text-[var(--muted)] leading-7">
                  پروژه باز ندارید. برای دعوت این فریلنسر، یک پروژه خصوصی
                  جدید برای او ثبت کنید.
                </p>
                <Link
                  href={`/new-project?freelancer=${freelancerId}`}
                  className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold inline-flex items-center justify-center"
                >
                  ثبت پروژه خصوصی جدید
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[var(--ink)]">
                    یکی از پروژه‌های باز خود را انتخاب کنید
                  </label>
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
                  >
                    {openProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[var(--ink)]">
                    پیام دعوت (اختیاری)
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="توضیح کوتاه درباره پروژه و همکاری مورد انتظار..."
                    className="w-full p-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-[10px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-medium">
                    {error}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSubmit}
                    className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold disabled:opacity-50"
                  >
                    {loading ? "در حال ارسال..." : "ارسال دعوت"}
                  </button>
                  <Link
                    href={`/new-project?freelancer=${freelancerId}`}
                    className="h-11 px-4 rounded-[8px] border border-[var(--border)] text-sm font-bold text-[var(--ink)] inline-flex items-center justify-center"
                  >
                    یا ثبت پروژه خصوصی جدید
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

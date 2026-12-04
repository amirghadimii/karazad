"use client";

import { useState } from "react";
import Link from "next/link";

export default function ProposalForm({
  projectId,
  isLoggedIn = true,
}: {
  projectId: string;
  isLoggedIn?: boolean;
}) {
  const [amount, setAmount] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isLoggedIn) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 space-y-3 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <h2 className="text-lg font-bold text-[#0F172A]">ارسال پیشنهاد برای این پروژه</h2>
        <div className="p-4 rounded-[10px] bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-sm text-[#0F172A] space-y-3">
          <p className="font-medium">
            نیاز به ورود: برای ارسال پیشنهاد روی این پروژه باید ابتدا وارد حساب پروژه‌آزاد خود شوید.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/auth/login"
              className="h-10 px-5 rounded-[10px] bg-[#0F4C5C] text-white text-xs font-bold inline-flex items-center justify-center"
            >
              ورود به حساب
            </Link>
            <Link
              href="/auth/signup"
              className="h-10 px-5 rounded-[10px] border border-[#E2E8F0] bg-white text-xs font-medium inline-flex items-center justify-center"
            >
              ثبت‌نام رایگان
            </Link>
          </div>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/proposals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          durationDays: Number(durationDays),
          message,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "خطا در ارسال پیشنهاد" });
        return;
      }
      setStatus({ type: "ok", text: "پیشنهاد شما با موفقیت ثبت شد." });
      setAmount("");
      setDurationDays("");
      setMessage("");
    } catch {
      setStatus({ type: "err", text: "خطا در ارتباط با سرور" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
      <h2 className="text-lg font-bold text-[var(--ink)]">ارسال پیشنهاد برای این پروژه</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              مبلغ پیشنهادی توافقی (تومان)
            </label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="مثلاً 4000000"
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              مدت زمان تحویل (روز)
            </label>
            <input
              type="number"
              required
              min={1}
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              placeholder="مثلاً 7"
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A]">
            توضیحات پیشنهاد
          </label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="روش اجرای کار و تجربیات مرتبط خود را بنویسید..."
            className="w-full p-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>

        {status && (
          <div
            className={`p-3 rounded-[10px] text-xs font-medium ${
              status.type === "ok"
                ? "bg-[#16A34A]/10 text-[#16A34A]"
                : "bg-[#DC2626]/10 text-[#DC2626]"
            }`}
          >
            {status.text}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white font-bold text-sm hover:opacity-95 disabled:opacity-50"
        >
          {loading ? "در حال ارسال..." : "ارسال پیشنهاد — بدون درصد"}
        </button>
      </form>
    </div>
  );
}

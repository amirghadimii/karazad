"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"mobile" | "code" | "done">("mobile");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "خطا در درخواست کد بازیابی");
        return;
      }
      setNotice(data.message || "");
      setStep("code");
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("رمز عبور جدید و تکرار آن یکسان نیستند.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, code, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در بازیابی رمز عبور");
        return;
      }
      setStep("done");
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-6 shadow-editorial">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-[#0F172A]">بازیابی رمز عبور</h1>
          <p className="text-sm text-[#64748B]">
            شماره موبایل حساب خود را وارد کنید تا کد بازیابی برای شما ارسال شود.
          </p>
        </div>

        {step === "mobile" && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#0F172A]">
                شماره موبایل
              </label>
              <input
                type="tel"
                inputMode="numeric"
                required
                dir="ltr"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="09123456789"
                className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-[10px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-[8px] bg-[var(--brand)] text-white font-bold text-sm hover:opacity-95 disabled:opacity-50"
            >
              {loading ? "در حال ارسال..." : "ارسال کد بازیابی"}
            </button>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={handleReset} className="space-y-4">
            {notice && (
              <div className="p-3 rounded-[10px] bg-[#14B8A6]/10 text-[#0F4C5C] text-xs font-medium">
                {notice}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#0F172A]">
                کد ۶ رقمی پیامک‌شده
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                dir="ltr"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm tracking-[0.3em] focus:outline-none focus:border-[#0F4C5C]"
              />
              <p className="text-xs text-[#64748B]">
                کد تا ۱۵ دقیقه معتبر است. پس از ۵ تلاش نادرست، کد باطل می‌شود و
                باید کد جدید بگیرید.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#0F172A]">
                رمز عبور جدید
              </label>
              <input
                type="password"
                required
                dir="ltr"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="حداقل ۸ کاراکتر"
                className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#0F172A]">
                تکرار رمز عبور جدید
              </label>
              <input
                type="password"
                required
                dir="ltr"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
              />
            </div>

            {error && (
              <div className="p-3 rounded-[10px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-[8px] bg-[var(--brand)] text-white font-bold text-sm hover:opacity-95 disabled:opacity-50"
            >
              {loading ? "در حال بررسی..." : "تغییر رمز عبور"}
            </button>

            <button
              type="button"
              onClick={handleRequestCode}
              disabled={loading}
              className="w-full text-xs text-[#0F4C5C] hover:underline min-h-[40px] disabled:opacity-50"
            >
              ارسال دوباره کد
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="space-y-4">
            <div className="p-3 rounded-[10px] bg-[#14B8A6]/10 text-[#0F4C5C] text-xs font-medium">
              رمز عبور با موفقیت تغییر کرد. اکنون می‌توانید با رمز جدید وارد
              شوید.
            </div>
            <Link
              href="/auth/login"
              className="flex items-center justify-center w-full h-11 rounded-[8px] bg-[var(--brand)] text-white font-bold text-sm hover:opacity-95"
            >
              ورود به حساب
            </Link>
          </div>
        )}

        {step !== "done" && (
          <div className="text-xs text-[#64748B] text-center">
            رمز خود را به خاطر آوردید؟{" "}
            <Link href="/auth/login" className="text-[#0F4C5C] font-medium">
              بازگشت به ورود
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

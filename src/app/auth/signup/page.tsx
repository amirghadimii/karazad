"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [role, setRole] = useState<"freelancer" | "employer">("freelancer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }
    if (!acceptTerms) {
      setError("لطفاً قوانین و حریم خصوصی پروژه‌آزاد را بپذیرید.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, mobile, password, role }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ثبت‌نام");
        return;
      }
      router.push("/dashboard");
      router.refresh();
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
          <h1 className="text-xl font-bold text-[#0F172A]">ثبت‌نام در پروژه‌آزاد</h1>
          <p className="text-sm text-[#64748B]">
            حساب رایگان بسازید؛ بدون درصد معامله.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              نام و نام خانوادگی
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              نام کاربری
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={30}
              dir="ltr"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
            <p className="text-[11px] text-[#64748B]">
              نام کاربری یکتاست؛ با موبایل یا همین نام کاربری وارد می‌شوید.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              شماره موبایل
            </label>
            <input
              type="tel"
              required
              dir="ltr"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="09123456789"
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              رمز عبور (حداقل ۸ کاراکتر)
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
              />
              <button
                type="button"
                aria-label="نمایش رمز عبور"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute left-1 top-0.5 w-10 h-10 inline-flex items-center justify-center text-[#64748B]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              تکرار رمز عبور
            </label>
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              dir="ltr"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              نقش کاربری
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value === "employer" ? "employer" : "freelancer")
              }
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
            >
              <option value="freelancer">فریلنسر (انجام پروژه)</option>
              <option value="employer">کارفرما (ثبت پروژه)</option>
            </select>
          </div>

          <label className="flex items-start gap-2 text-xs text-[#64748B] cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 rounded border-[#E2E8F0]"
            />
            <span>
              <Link href="/terms" className="text-[#0F4C5C] font-medium underline">
                قوانین و شرایط
              </Link>{" "}
              و{" "}
              <Link href="/privacy" className="text-[#0F4C5C] font-medium underline">
                حریم خصوصی
              </Link>{" "}
              پروژه‌آزاد را می‌پذیرم.
            </span>
          </label>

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
            {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
          </button>
        </form>

        <div className="text-xs text-[#64748B] text-center">
          قبلاً ثبت‌نام کرده‌اید؟{" "}
          <Link href="/auth/login" className="text-[#0F4C5C] font-medium">
            ورود
          </Link>
        </div>
      </div>
    </div>
  );
}

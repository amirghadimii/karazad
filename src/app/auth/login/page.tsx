"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

// F6 — login by MOBILE or USERNAME. Google login is offered only when it
// is configured (fetched from /api/auth/google/config) and only works for
// users who already linked their Google account — unknown Google accounts
// get ?google=not_linked and nothing is created for them.
const GOOGLE_MESSAGES: Record<string, string> = {
  not_linked: "حسابی با این گوگل ثبت نشده است — اول با موبایل ثبت‌نام کنید",
  blocked: "حساب کاربری شما مسدود شده است.",
  error: "ورود با گوگل ناموفق بود. دوباره تلاش کنید.",
  cancelled: "ورود با گوگل لغو شد.",
  unavailable: "ورود با گوگل هنوز فعال نشده است.",
  invalid_state: "ورود با گوگل ناموفق بود. دوباره تلاش کنید.",
  login_required: "برای اتصال گوگل ابتدا وارد شوید.",
};

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleConfigured, setGoogleConfigured] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("google");
    if (reason && GOOGLE_MESSAGES[reason]) {
      setError(GOOGLE_MESSAGES[reason]);
    }
    fetch("/api/auth/google/config")
      .then((res) => res.json())
      .then((data: { configured?: boolean }) =>
        setGoogleConfigured(Boolean(data.configured))
      )
      .catch(() => setGoogleConfigured(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: string };
      };
      if (!res.ok) {
        setError(data.error || "خطا در ورود به حساب");
        return;
      }
      if (data.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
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
          <h1 className="text-xl font-bold text-[#0F172A]">ورود به پروژه‌آزاد</h1>
          <p className="text-sm text-[#64748B]">
            برای مدیریت پروژه‌ها، پیشنهادها و میزکار وارد حساب پروژه‌آزاد خود شوید.
          </p>
        </div>

        {googleConfigured && (
          <>
            <a
              href="/api/auth/google/start"
              className="w-full h-11 rounded-[8px] border border-[#E2E8F0] bg-white text-sm font-bold text-[#0F172A] inline-flex items-center justify-center gap-2 hover:bg-[#F8FAFC]"
            >
              ورود با گوگل
            </a>
            <div className="flex items-center gap-3 text-xs text-[#64748B]">
              <span className="flex-1 h-px bg-[#E2E8F0]" />
              یا با موبایل / نام کاربری
              <span className="flex-1 h-px bg-[#E2E8F0]" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              شماره موبایل یا نام کاربری
            </label>
            <input
              type="text"
              required
              dir="ltr"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="09123456789 یا نام کاربری"
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-[#0F172A]">
                رمز عبور
              </label>
              <Link
                href="/auth/forgot"
                className="text-xs text-[#0F4C5C] hover:underline min-h-[40px] inline-flex items-center px-1"
              >
                فراموشی رمز عبور
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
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
            {loading ? "در حال ورود..." : "ورود"}
          </button>
        </form>

        <div className="text-xs text-[#64748B] text-center">
          حساب ندارید؟{" "}
          <Link href="/auth/signup" className="text-[#0F4C5C] font-medium">
            ثبت‌نام
          </Link>
        </div>
      </div>
    </div>
  );
}

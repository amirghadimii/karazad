"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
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
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-[#0F172A]">ورود به کارآزاد</h1>
          <p className="text-sm text-[#64748B]">
            برای مدیریت پروژه‌ها یا ورود به پنل مدیر وارد شوید.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              ایمیل
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              رمز عبور
            </label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            className="w-full h-11 rounded-[10px] bg-[#0F4C5C] text-white font-bold text-sm hover:opacity-95 disabled:opacity-50"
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

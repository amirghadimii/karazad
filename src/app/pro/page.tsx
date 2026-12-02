import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "حساب حرفه‌ای کارآزاد | به‌زودی",
  description: "امکانات حرفه‌ای کارآزاد در حال آماده‌سازی است.",
};

export default function ProComingSoonPage() {
  return (
    <div className="max-w-[700px] mx-auto px-4 md:px-6 py-16 text-center space-y-4">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-8 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/15 text-[#B45309]">
          به‌زودی
        </span>
        <h1 className="text-2xl font-extrabold text-[#0F172A]">
          امکانات حرفه‌ای کارآزاد
        </h1>
        <p className="text-sm text-[#64748B] leading-7">
          در حال حاضر تمام امکانات کارآزاد برای کارفرمایان و فریلنسرها کاملاً رایگان است.
        </p>
        <Link
          href="/projects"
          className="inline-flex h-11 px-6 items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold"
        >
          بازگشت به پروژه‌ها
        </Link>
      </div>
    </div>
  );
}

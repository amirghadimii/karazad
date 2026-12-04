import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, ShieldCheck, BarChart3 } from "lucide-react";

export const metadata: Metadata = {
  title: "حساب حرفه‌ای پروژه‌آزاد | به‌زودی",
  description: "امکانات حرفه‌ای پروژه‌آزاد در حال آماده‌سازی است.",
};

export default function ProComingSoonPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-12 space-y-8">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-8 text-center space-y-4 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/15 text-[#B45309]">
          به‌زودی
        </span>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          امکانات حرفه‌ای پروژه‌آزاد
        </h1>
        <p className="text-sm text-[#64748B] leading-7 max-w-xl mx-auto">
          در حال حاضر تمام امکانات پروژه‌آزاد برای کارفرمایان و فریلنسرها کاملاً رایگان و بدون محدودیت است. ابزارهای حرفه‌ای زیر در آینده به سامانه اضافه خواهند شد:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-right pt-4">
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
            <Sparkles className="w-5 h-5 text-[#F59E0B]" />
            <h2 className="font-bold text-sm text-[#0F172A]">نشان تایید و برجسته‌سازی</h2>
            <p className="text-xs text-[#64748B] leading-6">
              نمایش ویژه پروفایل فریلنسرهای باسابقه و پروژه‌های فوری در صدر نتایج.
            </p>
          </div>
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
            <BarChart3 className="w-5 h-5 text-[#0F4C5C]" />
            <h2 className="font-bold text-sm text-[#0F172A]">آمار پیشرفته پروفایل</h2>
            <p className="text-xs text-[#64748B] leading-6">
              تحلیل نرخ پذیرش پیشنهادها و بازدید کارفرمایان از نمونه‌کارها.
            </p>
          </div>
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
            <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
            <h2 className="font-bold text-sm text-[#0F172A]">بدون درصد معامله</h2>
            <p className="text-xs text-[#64748B] leading-6">
              همیشه صفر درصد کمیسیون؛ پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <Link
            href="/projects"
            className="inline-flex h-11 px-6 items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold"
          >
            بازگشت به پروژه‌ها
          </Link>
        </div>
      </div>
    </div>
  );
}

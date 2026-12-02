import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "درباره کارآزاد | کارآزاد",
  description:
    "آشنایی با کارآزاد؛ پلتفرم آزاد فریلنسری ایرانی بدون درصد معامله.",
};

export default function AboutPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          درباره کارآزاد
        </h1>
        <p className="text-sm text-[#64748B] leading-7">
          کارآزاد با هدف ایجاد یک بازار کار شفاف و آزاد برای فریلنسرها و کارفرمایان ایرانی ساخته شده است. در کارآزاد هیچ درصدی از پروژه‌ها کسر نمی‌شود؛ کارآزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است.
        </p>
      </div>
    </div>
  );
}

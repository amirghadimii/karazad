import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Users, Briefcase } from "lucide-react";

export const metadata: Metadata = {
  title: "درباره پروژه‌آزاد | پروژه‌آزاد",
  description:
    "آشنایی با پروژه‌آزاد؛ پلتفرم آزاد فریلنسری ایرانی بدون درصد معامله.",
};

export default function AboutPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          درباره پروژه‌آزاد
        </h1>

        <p className="text-sm text-[#64748B] leading-7">
          پروژه‌آزاد با ماموریت ایجاد یک بازار کار آزاد، شفاف و بدون کارمزد درصدی برای فریلنسرها و کارفرمایان ایرانی ساخته شده است. در پروژه‌آزاد هیچ درصدی از پروژه‌ها کسر نمی‌شود؛ پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
            <div className="font-bold text-sm text-[#0F172A]">۰٪ کمیسیون معامله</div>
            <div className="text-xs text-[#64748B]">تمام دستمزد متعلق به فریلنسر است</div>
          </div>
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <Briefcase className="w-5 h-5 text-[#0F4C5C]" />
            <div className="font-bold text-sm text-[#0F172A]">۳ روش همکاری</div>
            <div className="text-xs text-[#64748B]">پروژه، مسابقه و خدمات آماده</div>
          </div>
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <Users className="w-5 h-5 text-[#F59E0B]" />
            <div className="font-bold text-sm text-[#0F172A]">ارتباط مستقیم</div>
            <div className="text-xs text-[#64748B]">میزکار اختصاصی و امتیاز دوطرفه</div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
          <span>
            تماس با ما:{" "}
            <span dir="ltr" className="font-medium text-[#0F4C5C]">support@projeazad.ir</span>
          </span>
          <Link href="/projects" className="text-[#0F4C5C] font-bold">
            مشاهده پروژه‌های باز
          </Link>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ShieldCheck, Briefcase, Users, Award } from "lucide-react";

export default function HomePage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-12">
      <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <div className="space-y-4 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/15 text-[#B45309]">
            کاملاً رایگان — بدون درصد معامله
          </span>
          <h1 className="text-2xl md:text-4xl font-extrabold text-[#0F172A] leading-tight">
            کار را آزادانه انجام بده، بدون درصد و واسطه مالی
          </h1>
          <p className="text-[#64748B] text-base leading-7">
            در کارآزاد، کارفرما و فریلنسر مستقیم با هم توافق می‌کنند. سامانه هیچ پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و بین خود طرفین انجام می‌شود.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/projects/new"
              className="h-11 px-6 rounded-[10px] bg-[#0F4C5C] text-white font-bold text-sm inline-flex items-center justify-center hover:opacity-95"
            >
              ثبت پروژه رایگان
            </Link>
            <Link
              href="/projects"
              className="h-11 px-6 rounded-[10px] border border-[#E2E8F0] bg-white text-[#0F172A] font-medium text-sm inline-flex items-center justify-center hover:bg-[#F8FAFC]"
            >
              مشاهده پروژه‌ها
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <Briefcase className="w-5 h-5 text-[#0F4C5C]" />
            <div className="font-bold text-sm">۲۰+ پروژه نمونه</div>
            <div className="text-xs text-[#64748B]">در ۸ دسته‌بندی تخصصی</div>
          </div>
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <Users className="w-5 h-5 text-[#14B8A6]" />
            <div className="font-bold text-sm">۱۵+ فریلنسر</div>
            <div className="text-xs text-[#64748B]">آماده همکاری مستقیم</div>
          </div>
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <ShieldCheck className="w-5 h-5 text-[#14B8A6]" />
            <div className="font-bold text-sm">توافق شفاف</div>
            <div className="text-xs text-[#64748B]">تسویه مستقیم بین طرفین</div>
          </div>
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <Award className="w-5 h-5 text-[#F59E0B]" />
            <div className="font-bold text-sm">مسابقه و خدمات</div>
            <div className="text-xs text-[#64748B]">۳ روش استخدام متنوع</div>
          </div>
        </div>
      </section>
    </div>
  );
}

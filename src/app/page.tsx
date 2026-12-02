import Link from "next/link";
import { and, count, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projects, users, proposals } from "@/db/schema";
import HeroSearchForm from "@/components/HeroSearchForm";
import { getAvatarUrl } from "@/lib/media";
import {
  Code2,
  FileText,
  Palette,
  TrendingUp,
  Briefcase,
  Compass,
  Mic,
  Sparkles,
  Star,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

export const dynamic = "force-dynamic";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2,
  FileText,
  Palette,
  TrendingUp,
  Briefcase,
  Compass,
  Mic,
  Sparkles,
};

export default async function HomePage() {
  const db = await getDb();

  const [allCategories, latestProjects, topFreelancers, [{ value: completedCount }], allProposals] =
    await Promise.all([
      db.select().from(categories),
      db
        .select({
          id: projects.id,
          title: projects.title,
          description: projects.description,
          budgetMin: projects.budgetMin,
          budgetMax: projects.budgetMax,
          createdAt: projects.createdAt,
          deadline: projects.deadline,
          employerName: users.name,
        })
        .from(projects)
        .leftJoin(users, eq(projects.employerId, users.id))
        .where(and(isNull(projects.deletedAt), eq(projects.isPrivate, 0)))
        .orderBy(desc(projects.createdAt))
        .limit(3),
      db
        .select({
          id: users.id,
          name: users.name,
          title: users.title,
          skills: users.skills,
          ratingAvg: users.ratingAvg,
          ratingCount: users.ratingCount,
          completedProjects: users.completedProjects,
        })
        .from(users)
        .where(eq(users.role, "freelancer"))
        .orderBy(desc(users.ratingAvg), desc(users.completedProjects))
        .limit(4),
      db
        .select({ value: count() })
        .from(projects)
        .where(and(isNull(projects.deletedAt), eq(projects.status, "completed"))),
      db.select({ projectId: proposals.projectId }).from(proposals),
    ]);

  const propCountMap = new Map<string, number>();
  for (const p of allProposals) {
    propCountMap.set(p.projectId, (propCountMap.get(p.projectId) || 0) + 1);
  }

  return (
    <div className="space-y-12 pb-12">
      {/* 1. Hero + Single Search Box + Trust Row */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F59E0B]/15 text-[#B45309]">
              کاملاً رایگان — بدون درصد معامله
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] leading-tight">
              کار را آزادانه انجام بده، بدون درصد و واسطه مالی
            </h1>
            <p className="text-[#64748B] text-base leading-7 max-w-xl">
              کارفرما و فریلنسر مستقیم با هم توافق می‌کنند. کارآزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و بین خود طرفین انجام می‌شود.
            </p>

            <HeroSearchForm />

            {/* Trust Row */}
            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                <ShieldCheck className="w-4 h-4 text-[#14B8A6]" />
                مورد اعتماد کسب‌وکارهای ایرانی
              </span>
              <span>{completedCount.toLocaleString("fa-IR")} پروژه تکمیل‌شده</span>
              <span>همکاری مستقیم بدون کمیسیون</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <svg
              viewBox="0 0 400 280"
              className="w-full max-w-md h-auto"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="heroBg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0F4C5C" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.18" />
                </linearGradient>
              </defs>
              <rect x="16" y="16" width="368" height="248" rx="24" fill="url(#heroBg)" stroke="#14B8A6" strokeOpacity="0.3" strokeWidth="2" />
              <rect x="44" y="46" width="312" height="72" rx="14" fill="#FFFFFF" stroke="#E2E8F0" />
              <circle cx="80" cy="82" r="18" fill="#0F4C5C" />
              <text x="80" y="87" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">ک</text>
              <text x="200" y="76" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="bold">توافق مستقیم کارفرما و فریلنسر</text>
              <text x="200" y="96" textAnchor="middle" fill="#14B8A6" fontSize="11" fontWeight="bold">۰٪ کارمزد معامله • تسویه مستقیم</text>
              <rect x="44" y="136" width="148" height="96" rx="14" fill="#0F4C5C" />
              <text x="118" y="176" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold">ثبت پروژه رایگان</text>
              <text x="118" y="198" textAnchor="middle" fill="#14B8A6" fontSize="11">در ۸ دسته‌بندی</text>
              <rect x="208" y="136" width="148" height="96" rx="14" fill="#FFFFFF" stroke="#14B8A6" strokeWidth="2" />
              <text x="282" y="176" textAnchor="middle" fill="#0F4C5C" fontSize="13" fontWeight="bold">میزکار شفاف</text>
              <text x="282" y="198" textAnchor="middle" fill="#64748B" fontSize="11">چت، تحویل و امتیاز</text>
            </svg>
          </div>
        </div>
      </section>

      {/* 2. 8 Categories Row */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#0F172A]">دسته‌بندی‌های تخصصی</h2>
          <Link href="/categories" className="text-xs font-bold text-[#0F4C5C] inline-flex items-center gap-1">
            مشاهده همه
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {allCategories.slice(0, 8).map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Briefcase;
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-4 flex flex-col items-center text-center gap-2.5 hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.04)]"
              >
                <div className="w-10 h-10 rounded-full bg-[#0F4C5C]/10 text-[#0F4C5C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-[#0F172A] leading-5">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Newest Projects (4-col: 3 compact cards + 1 CTA card) */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-4">
        <h2 className="text-xl font-bold text-[#0F172A]">جدیدترین پروژه‌ها</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {latestProjects.map((proj) => (
            <Link
              key={proj.id}
              href={`/projects/${proj.id}`}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-4 hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>ثبت: {new Date(proj.createdAt).toLocaleDateString("fa-IR")}</span>
                  <span>{(propCountMap.get(proj.id) || 0).toLocaleString("fa-IR")} پیشنهاد</span>
                </div>
                <h3 className="font-bold text-sm text-[#0F172A] line-clamp-1">
                  {proj.title}
                </h3>
                <p className="text-xs text-[#64748B] line-clamp-2 leading-5">
                  {proj.description}
                </p>
                <div className="text-[11px] text-[#64748B]">
                  کارفرما: {proj.employerName || "کارفرما"}
                </div>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0] text-xs font-bold text-[#0F4C5C]">
                {proj.budgetMin.toLocaleString("fa-IR")} تا{" "}
                {proj.budgetMax.toLocaleString("fa-IR")} تومان
              </div>
            </Link>
          ))}
          <Link
            href="/projects"
            className="bg-[#0F4C5C] text-white rounded-[12px] p-5 flex flex-col justify-between gap-4 hover:opacity-95"
          >
            <div className="space-y-2">
              <div className="text-xs text-white/80">بازار کار کارآزاد</div>
              <div className="font-extrabold text-lg">مشاهده همه پروژه‌ها</div>
              <p className="text-xs text-white/80 leading-6">
                پروژه‌های باز را ببینید و بدون پرداخت کمیسیون پیشنهاد بفرستید.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold">
              ورود به لیست پروژه‌ها
              <ArrowLeft className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* 4. Top Freelancers */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#0F172A]">برترین فریلنسرها</h2>
          <Link href="/freelancers" className="text-xs font-bold text-[#0F4C5C] inline-flex items-center gap-1">
            همه فریلنسرها
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topFreelancers.map((fl) => {
            let flSkills: string[] = [];
            try {
              flSkills = JSON.parse(fl.skills || "[]");
            } catch {
              flSkills = [];
            }
            return (
              <Link
                key={fl.id}
                href={`/freelancers/${fl.id}`}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-3 hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={getAvatarUrl(fl.id)}
                      alt={fl.name}
                      className="w-11 h-11 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#0F172A] truncate">
                        {fl.name}
                      </div>
                      <div className="text-xs text-[#64748B] truncate">
                        {fl.title || "فریلنسر"}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {flSkills.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded text-[11px] bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E2E8F0]">
                  <span className="inline-flex items-center gap-1 font-bold text-[#B45309]">
                    <Star className="w-3.5 h-3.5 fill-current text-[#F59E0B]" />
                    {fl.ratingAvg.toLocaleString("fa-IR")} ({fl.ratingCount.toLocaleString("fa-IR")} نظر)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748B]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#14B8A6]" />
                    {fl.completedProjects.toLocaleString("fa-IR")} پروژه
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Employer Section */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#0F172A]">
              کارفرما هستید؟ پروژه خود را رایگان ثبت کنید
            </h2>
            <p className="text-sm text-[#64748B] leading-7">
              پروژه خود را منتشر کنید، پیشنهادهای متخصصان را مقایسه کنید و مستقیم با فریلنسر مورد نظر توافق کنید؛ بدون هیچ کارمزد پنهان.
            </p>
            <Link
              href="/new-project"
              className="inline-flex h-11 px-6 items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold"
            >
              ثبت پروژه رایگان
            </Link>
          </div>
          <div className="flex justify-center">
            <svg viewBox="0 0 320 180" className="w-full max-w-xs h-auto" aria-hidden="true">
              <rect x="10" y="10" width="300" height="160" rx="16" fill="#0F4C5C" fillOpacity="0.06" stroke="#0F4C5C" strokeOpacity="0.2" />
              <rect x="28" y="28" width="264" height="44" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
              <circle cx="52" cy="50" r="12" fill="#14B8A6" />
              <text x="165" y="54" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="bold">پیشنهادهای متنوع متخصصان</text>
              <rect x="28" y="84" width="126" height="64" rx="10" fill="#0F4C5C" />
              <text x="91" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">توافق مستقیم</text>
              <text x="91" y="132" textAnchor="middle" fill="#14B8A6" fontSize="10">بدون کارمزد</text>
              <rect x="166" y="84" width="126" height="64" rx="10" fill="#14B8A6" fillOpacity="0.15" stroke="#14B8A6" />
              <text x="229" y="114" textAnchor="middle" fill="#0F4C5C" fontSize="11" fontWeight="bold">تحویل مرحله‌ای</text>
              <text x="229" y="132" textAnchor="middle" fill="#0F4C5C" fontSize="10">در میزکار</text>
            </svg>
          </div>
        </div>
      </section>

      {/* 6. Freelancer Section */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex justify-center order-2 md:order-1">
            <svg viewBox="0 0 320 180" className="w-full max-w-xs h-auto" aria-hidden="true">
              <rect x="10" y="10" width="300" height="160" rx="16" fill="#14B8A6" fillOpacity="0.08" stroke="#14B8A6" strokeOpacity="0.3" />
              <circle cx="70" cy="64" r="24" fill="#0F4C5C" />
              <text x="70" y="69" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">۱۰۰٪</text>
              <text x="195" y="58" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="bold">درآمد کامل مال شماست</text>
              <text x="195" y="78" textAnchor="middle" fill="#64748B" fontSize="11">بدون کسر هیچ درصدی</text>
              <rect x="32" y="108" width="256" height="42" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
              <text x="160" y="133" textAnchor="middle" fill="#0F4C5C" fontSize="12" fontWeight="bold">پروژه، مسابقه و خدمات آماده</text>
            </svg>
          </div>
          <div className="space-y-4 order-1 md:order-2">
            <h2 className="text-2xl font-extrabold text-[#0F172A]">
              فریلنسر هستید؟ درآمدتان کامل مال خودتان است
            </h2>
            <p className="text-sm text-[#64748B] leading-7">
              در کارآزاد هیچ درصدی از دستمزد شما کسر نمی‌شود. با کارفرما مستقیم توافق کنید، کار را در میزکار تحویل دهید و امتیاز بگیرید.
            </p>
            <Link
              href="/projects"
              className="inline-flex h-11 px-6 items-center justify-center rounded-[10px] bg-[#14B8A6] text-white text-sm font-bold"
            >
              مشاهده پروژه‌های باز
            </Link>
          </div>
        </div>
      </section>

      {/* 7. CTA Banner */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="bg-[#0F4C5C] text-white rounded-[12px] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold">همین حالا همکاری را شروع کنید</h2>
            <p className="text-sm text-white/80">
              ساخت حساب کاربری و ثبت پروژه در کارآزاد کاملاً رایگان است.
            </p>
          </div>
          <Link
            href="/auth/signup"
            className="h-11 px-6 rounded-[10px] bg-[#14B8A6] text-white text-sm font-bold inline-flex items-center justify-center shrink-0"
          >
            شروع رایگان در کارآزاد
          </Link>
        </div>
      </section>
    </div>
  );
}

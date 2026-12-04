import Link from "next/link";
import Image from "next/image";
import { and, count, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projects, users, proposals, services } from "@/db/schema";
import HeroSearchForm from "@/components/HeroSearchForm";
import { getAvatarUrl, getCategoryCoverUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";
import {
  Star,
  CheckCircle2,
  ArrowLeft,
  Clock,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await getDb();

  const [
    allCategories,
    allPublicProjects,
    latestProjects,
    topFreelancers,
    [{ value: completedCount }],
    allProposals,
    featuredServices,
  ] = await Promise.all([
    db.select().from(categories),
    db
      .select({ categoryId: projects.categoryId })
      .from(projects)
      .where(and(isNull(projects.deletedAt), eq(projects.isPrivate, 0))),
    db
      .select({
        id: projects.id,
        title: projects.title,
        description: projects.description,
        categoryId: projects.categoryId,
        skills: projects.skills,
        budgetMin: projects.budgetMin,
        budgetMax: projects.budgetMax,
        createdAt: projects.createdAt,
        deadline: projects.deadline,
        employerId: projects.employerId,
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
      .where(
        and(
          isNull(projects.deletedAt),
          eq(projects.status, "completed"),
          eq(projects.isPrivate, 0)
        )
      ),
    db.select({ projectId: proposals.projectId }).from(proposals),
    db
      .select({
        id: services.id,
        title: services.title,
        price: services.price,
        deliveryDays: services.deliveryDays,
        categoryId: services.categoryId,
        sellerId: services.freelancerId,
        sellerName: users.name,
      })
      .from(services)
      .leftJoin(users, eq(services.freelancerId, users.id))
      .orderBy(desc(services.createdAt))
      .limit(3),
  ]);

  const catProjCount = new Map<string, number>();
  for (const p of allPublicProjects) {
    catProjCount.set(p.categoryId, (catProjCount.get(p.categoryId) || 0) + 1);
  }
  const propCountMap = new Map<string, number>();
  for (const p of allProposals) {
    propCountMap.set(p.projectId, (propCountMap.get(p.projectId) || 0) + 1);
  }

  const featuredFreelancer = topFreelancers[0];

  return (
    <div className="space-y-16 md:space-y-24 pb-16">
      {/* §4.1 Hero: Right-aligned RTL, search-first */}
      <section className="pt-8 md:pt-14">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="hero-title text-[var(--ink)]">
              کار را{" "}
              <span className="text-[var(--accent-interactive)]">آزادانه</span>{" "}
              انجام بده
            </h1>
            <p className="text-base md:text-lg text-[var(--muted)] max-w-xl leading-relaxed">
              بدون درصد معامله — قیمت توافقی، مستقیم با فریلنسر. پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه مستقیم بین طرفین است.
            </p>

            <HeroSearchForm />

            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span>جست‌وجوهای پرتکرار:</span>
              <Link
                href="/projects?q=لوگو"
                className="min-h-[40px] inline-flex items-center px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--brand)] text-[var(--ink)]"
              >
                طراحی لوگو
              </Link>
              <Link
                href="/projects?q=فروشگاه"
                className="min-h-[40px] inline-flex items-center px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--brand)] text-[var(--ink)]"
              >
                ساخت فروشگاه اینترنتی
              </Link>
              <Link
                href="/projects?q=سئو"
                className="min-h-[40px] inline-flex items-center px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--brand)] text-[var(--ink)]"
              >
                سئو و محتوا
              </Link>
            </div>
          </div>

          {/* Proof collage with real freelancer photo & cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 shadow-editorial space-y-4">
              <div className="flex items-center gap-3">
                <Image
                  src={getAvatarUrl(featuredFreelancer?.id || "user-fl-2")}
                  alt={featuredFreelancer?.name || "مریم حسینی"}
                  width={56}
                  height={56}
                  sizes="56px"
                  priority
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="w-14 h-14 rounded-full object-cover border border-[var(--border)] shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[var(--ink)]">
                      {featuredFreelancer?.name || "مریم حسینی"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--amber)]/15 text-[#92400E]">
                      فریلنسر برتر
                    </span>
                  </div>
                  <div className="text-xs text-[var(--muted)] truncate">
                    {featuredFreelancer?.title || "طراح ارشد UI/UX"}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-[12px] bg-[var(--surface-muted)] text-xs text-[var(--ink)] leading-6">
                «طراحی رابط کاربری اپلیکیشن مدیریت مالی شخصی — تحویل ۵ روزه، تسویه مستقیم و بدون کسر هیچ درصدی.»
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--muted)] tabular-nums">
                <span className="inline-flex items-center gap-1 font-bold text-[var(--ink)]">
                  <Star className="w-3.5 h-3.5 fill-current text-[var(--amber)]" />
                  {(featuredFreelancer?.ratingAvg || 5).toLocaleString("fa-IR")} (
                  {(featuredFreelancer?.ratingCount || 3).toLocaleString("fa-IR")} نظر)
                </span>
                <span>
                  {completedCount.toLocaleString("fa-IR")} پروژه تکمیل‌شده در سامانه
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* §4.2 8 Categories with real cover images */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-[32px] font-bold text-[var(--ink)]">
            دسته‌بندی‌های تخصصی
          </h2>
          <Link
            href="/categories"
            className="text-sm font-bold text-[var(--brand)] inline-flex items-center gap-1"
          >
            مشاهده همه
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {allCategories.slice(0, 8).map((cat) => {
            const pCount = catProjCount.get(cat.id) || 0;
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] overflow-hidden shadow-editorial hover:border-[var(--brand)] transition-colors flex flex-col"
              >
                <div className="relative w-full h-28 overflow-hidden">
                  <Image
                    src={getCategoryCoverUrl(cat.slug)}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-bold text-sm text-[var(--ink)]">{cat.name}</h3>
                  <p className="text-xs text-[var(--muted)] tabular-nums">
                    {pCount.toLocaleString("fa-IR")} پروژه باز
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* §4.3 Newest Projects (§5 proof cards) */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-[32px] font-bold text-[var(--ink)]">
            جدیدترین پروژه‌ها
          </h2>
          <Link
            href="/projects"
            className="text-sm font-bold text-[var(--brand)] inline-flex items-center gap-1"
          >
            مشاهده همه
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestProjects.map((proj) => {
            let projSkills: string[] = [];
            try {
              projSkills = JSON.parse(proj.skills || "[]");
            } catch {
              projSkills = [];
            }
            const pCount = propCountMap.get(proj.id) || 0;
            return (
              <Link
                key={proj.id}
                href={`/projects/${proj.id}`}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 flex flex-col justify-between gap-4 shadow-editorial hover:border-[var(--brand)] transition-colors"
              >
                <div className="space-y-3">
                  <h3 className="font-bold text-base text-[var(--brand)] line-clamp-2">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] line-clamp-2 leading-6">
                    {proj.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {projSkills.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-[var(--surface-muted)] text-[var(--ink)]"
                      >
                        <bdi>{s}</bdi>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[var(--border)] text-xs">
                  <div className="font-bold text-[var(--ink)] tabular-nums">
                    {proj.budgetMin.toLocaleString("fa-IR")} تا{" "}
                    {proj.budgetMax.toLocaleString("fa-IR")} تومان{" "}
                    <span className="text-[var(--accent-interactive)] font-medium">
                      — بدون درصد
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                    <span>{pCount.toLocaleString("fa-IR")} پیشنهاد</span>
                    <span>کارفرما: {proj.employerName || "کارفرما"}</span>
                  </div>
                </div>
              </Link>
            );
          })}

          <Link
            href="/new-project"
            className="bg-[var(--dark-band)] text-white rounded-[16px] p-6 flex flex-col justify-between gap-4 shadow-editorial hover:opacity-95 transition-opacity"
          >
            <div className="space-y-2">
              <span className="text-xs text-[var(--accent)] font-bold">
                شروع سریع و رایگان
              </span>
              <h3 className="font-extrabold text-xl">پروژه خود را ثبت کنید</h3>
              <p className="text-xs text-[#CBD5E1] leading-6">
                پیشنهادهای متخصصان را دریافت کنید و مستقیم با فریلنسر توافق کنید.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
              ثبت پروژه جدید
              <ArrowLeft className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* §4.4 Top Freelancers (§6 proof cards) */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-[32px] font-bold text-[var(--ink)]">
            برترین فریلنسرها
          </h2>
          <Link
            href="/freelancers"
            className="text-sm font-bold text-[var(--brand)] inline-flex items-center gap-1"
          >
            همه فریلنسرها
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topFreelancers.map((fl, idx) => {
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
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 flex flex-col justify-between gap-4 shadow-editorial hover:border-[var(--brand)] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={getAvatarUrl(fl.id)}
                      alt={fl.name}
                      width={48}
                      height={48}
                      sizes="48px"
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                      className="w-12 h-12 rounded-full object-cover border border-[var(--border)] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-[var(--ink)] truncate">
                          {fl.name}
                        </span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-interactive)] shrink-0" />
                      </div>
                      <div className="text-xs text-[var(--muted)] truncate">
                        {fl.title || "فریلنسر"}
                      </div>
                    </div>
                  </div>

                  {idx === 0 && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--amber)]/15 text-[#92400E]">
                      فریلنسر برتر
                    </span>
                  )}

                  <div className="text-xs text-[var(--muted)]">
                    سابقه همکاری با سهراب کریمی
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {flSkills.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-[var(--surface-muted)] text-[var(--ink)]"
                      >
                        <bdi>{s}</bdi>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[var(--border)] text-xs tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--ink)]">
                      <Star className="w-3.5 h-3.5 fill-current text-[var(--amber)]" />
                      {fl.ratingAvg.toLocaleString("fa-IR")} ({fl.ratingCount.toLocaleString("fa-IR")} نظر)
                    </span>
                    <span className="text-[var(--muted)]">
                      {fl.completedProjects.toLocaleString("fa-IR")} پروژه
                    </span>
                  </div>
                  <div className="text-[var(--brand)] font-bold">
                    نرخ: توافقی — بدون درصد
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* §4.5 "آدم‌ها، نه پروفایل‌ها" */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-editorial">
          <div className="md:col-span-4 flex justify-center">
            <Image
              src={getAvatarUrl("user-fl-2")}
              alt="مریم حسینی"
              width={192}
              height={192}
              sizes="192px"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="w-48 h-48 rounded-[20px] object-cover border border-[var(--border)]"
            />
          </div>
          <div className="md:col-span-8 space-y-4">
            <span className="text-xs font-bold text-[var(--accent-interactive)]">
              آدم‌ها، نه پروفایل‌ها
            </span>
            <h2 className="text-2xl md:text-[32px] font-bold text-[var(--ink)]">
              مریم حسینی — طراح رابط کاربری اپلیکیشن مالی، تحویل ۵ روزه
            </h2>
            <p className="text-sm md:text-base text-[var(--muted)] leading-8">
              «در پروژه‌آزاد مستقیم با کارفرما روی جزئیات دیزاین سیستم صحبت کردم، فایل‌های فیگما را در میزکار تحویل دادم و کل مبلغ توافقی بدون کسر هیچ کارمزدی به دستم رسید.»
            </p>
            <Link
              href="/freelancers/user-fl-2"
              className="inline-flex h-11 px-6 items-center justify-center rounded-[8px] border border-[var(--brand)] text-[var(--brand)] text-sm font-bold hover:bg-[var(--brand)] hover:text-white transition-colors"
            >
              مشاهده پروفایل مریم حسینی
            </Link>
          </div>
        </div>
      </section>

      {/* §4.6 Employer & §4.7 Freelancer */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] overflow-hidden shadow-editorial flex flex-col justify-between">
          <div className="relative w-full h-44 overflow-hidden">
            <Image
              src={getCategoryCoverUrl("dev-and-it")}
              alt="برای کارفرماها"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover"
            />
          </div>
          <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              برای کارفرماها: پروژه خود را رایگان ثبت کنید
            </h2>
            <p className="text-sm text-[var(--muted)] leading-7">
              پیشنهادهای متخصصان را مقایسه کنید، در میزکار گفتگو و تحویل بگیرید و مستقیم با فریلنسر تسویه کنید.
            </p>
            <Link
              href="/new-project"
              className="inline-flex h-11 px-6 items-center justify-center rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold"
            >
              ثبت پروژه رایگان
            </Link>
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] overflow-hidden shadow-editorial flex flex-col justify-between">
          <div className="relative w-full h-44 overflow-hidden">
            <Image
              src={getCategoryCoverUrl("design-and-creativity")}
              alt="برای فریلنسرها"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover"
            />
          </div>
          <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              برای فریلنسرها: ۱۰۰٪ درآمد مال خودتان است
            </h2>
            <p className="text-sm text-[var(--muted)] leading-7">
              هیچ درصدی از دستمزد شما کسر نمی‌شود. با کارفرما مستقیم توافق کنید و امتیاز واقعی بگیرید.
            </p>
            <Link
              href="/projects"
              className="inline-flex h-11 px-6 items-center justify-center rounded-[8px] bg-[var(--accent-interactive)] text-white text-sm font-bold"
            >
              مشاهده پروژه‌های باز
            </Link>
          </div>
        </div>
      </section>

      {/* §4.8 Ready Services */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-[32px] font-bold text-[var(--ink)]">
            خدمات آماده
          </h2>
          <Link
            href="/services"
            className="text-sm font-bold text-[var(--brand)] inline-flex items-center gap-1"
          >
            فروشگاه خدمات
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredServices.map((srv) => (
            <Link
              key={srv.id}
              href={`/services/${srv.id}`}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] overflow-hidden shadow-editorial hover:border-[var(--brand)] transition-colors flex flex-col justify-between"
            >
              <div className="relative w-full h-36 overflow-hidden">
                <Image
                  src={getCategoryCoverUrl(srv.categoryId)}
                  alt={srv.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-cover"
                />
              </div>
              <div className="p-6 space-y-3">
                <h3 className="font-bold text-base text-[var(--ink)]">{srv.title}</h3>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                  <Image
                    src={getAvatarUrl(srv.sellerId)}
                    alt={srv.sellerName || "فروشنده"}
                    width={24}
                    height={24}
                    sizes="24px"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span>{srv.sellerName || "فریلنسر پروژه‌آزاد"}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    تحویل {srv.deliveryDays.toLocaleString("fa-IR")} روزه
                  </span>
                </div>
                <div className="pt-3 border-t border-[var(--border)] text-sm font-bold text-[var(--brand)] tabular-nums">
                  قیمت: {srv.price.toLocaleString("fa-IR")} تومان{" "}
                  <span className="text-xs font-medium text-[var(--accent-interactive)]">
                    (توافقی — بدون درصد)
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* §4.10 Dark-band CTA */}
      <section className="max-w-[1200px] mx-auto px-4 md:px-6">
        <div className="bg-[var(--dark-band)] text-white rounded-[16px] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-editorial">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-[32px] font-bold">
              همین حالا پروژه خود را ثبت کنید
            </h2>
            <p className="text-sm text-[#CBD5E1]">
              ثبت پروژه و ساخت حساب کاربری در پروژه‌آزاد کاملاً رایگان است — بدون درصد معامله.
            </p>
          </div>
          <Link
            href="/new-project"
            className="h-12 px-7 rounded-[8px] bg-[var(--accent-interactive)] text-white text-sm font-bold inline-flex items-center justify-center shrink-0 hover:opacity-95"
          >
            ثبت پروژه
          </Link>
        </div>
      </section>
    </div>
  );
}

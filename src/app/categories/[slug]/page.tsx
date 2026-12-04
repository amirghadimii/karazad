import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { and, desc, eq, isNull, like, or } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, projects, services, users } from "@/db/schema";
import { getAvatarUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";
import { Briefcase, Clock, ArrowLeft, User, Star } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await getDb();
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);

  if (!category) {
    return { title: "دسته یافت نشد | پروژه‌آزاد" };
  }

  return {
    title: `پروژه‌های ${category.name} و استخدام فریلنسر | پروژه‌آزاد`,
    description: `${category.description} — ثبت پروژه رایگان و همکاری مستقیم با فریلنسرهای ${category.name} در پروژه‌آزاد، بدون درصد معامله.`,
    alternates: {
      canonical: `/categories/${category.slug}`,
    },
    openGraph: {
      title: `پروژه‌های ${category.name} | پروژه‌آزاد`,
      description: category.description,
      locale: "fa_IR",
      type: "website",
    },
  };
}

export default async function CategoryLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await getDb();

  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);

  if (!category) {
    notFound();
  }

  const kw = category.name.split(" ")[0];
  const [catProjects, catServices, catFreelancers] = await Promise.all([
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
      .where(
        and(
          eq(projects.categoryId, category.id),
          eq(projects.status, "open"),
          eq(projects.isPrivate, 0),
          isNull(projects.deletedAt)
        )
      )
      .orderBy(desc(projects.createdAt)),
    db
      .select({
        id: services.id,
        title: services.title,
        description: services.description,
        price: services.price,
        deliveryDays: services.deliveryDays,
        createdAt: services.createdAt,
        sellerName: users.name,
      })
      .from(services)
      .leftJoin(users, eq(services.freelancerId, users.id))
      .where(eq(services.categoryId, category.id))
      .orderBy(desc(services.createdAt)),
    db
      .select({
        id: users.id,
        name: users.name,
        title: users.title,
        ratingAvg: users.ratingAvg,
        completedProjects: users.completedProjects,
      })
      .from(users)
      .where(
        and(
          eq(users.role, "freelancer"),
          or(like(users.title, `%${kw}%`), like(users.bio, `%${kw}%`))!
        )
      )
      .orderBy(desc(users.ratingAvg))
      .limit(6),
  ]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 space-y-10">
      <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-4 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Link href="/" className="hover:text-[#0F4C5C]">خانه</Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-[#0F4C5C]">دسته‌بندی‌ها</Link>
          <span>/</span>
          <span className="text-[#0F172A] font-medium">{category.name}</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          پروژه‌ها و فریلنسرهای {category.name}
        </h1>
        <p className="text-sm md:text-base text-[#64748B] max-w-2xl">
          {category.description}. در پروژه‌آزاد بدون پرداخت هیچ درصدی با فریلنسر توافق کنید و تسویه را مستقیم خارج از سامانه انجام دهید.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/new-project"
            className="h-10 px-5 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold inline-flex items-center justify-center"
          >
            ثبت پروژه {category.name}
          </Link>
          <Link
            href="/categories"
            className="h-10 px-5 rounded-[10px] border border-[#E2E8F0] text-sm font-medium inline-flex items-center gap-1.5"
          >
            همه دسته‌ها
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#0F172A]">
          پروژه‌های باز ({catProjects.length.toLocaleString("fa-IR")})
        </h2>
        {catProjects.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-sm text-[#64748B]">
            در حال حاضر پروژه بازی در این دسته ثبت نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catProjects.map((proj) => (
              <Link
                key={proj.id}
                href={`/projects/${proj.id}`}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-3 h-full hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base text-[#0F172A]">
                      {proj.title}
                    </h3>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#16A34A]/15 text-[#16A34A]">
                      باز
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] line-clamp-2">
                    {proj.description}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1 text-[#0F4C5C] font-bold">
                    <Briefcase className="w-3.5 h-3.5" />
                    {proj.budgetMin.toLocaleString("fa-IR")} تا{" "}
                    {proj.budgetMax.toLocaleString("fa-IR")} تومان
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    ثبت: {new Date(proj.createdAt).toLocaleDateString("fa-IR")} • کارفرما:{" "}
                    {proj.employerName || "کارفرما"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {catServices.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#0F172A]">
            خدمات آماده مرتبط ({catServices.length.toLocaleString("fa-IR")})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catServices.map((srv) => (
              <Link
                key={srv.id}
                href={`/services/${srv.id}`}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-2 h-full hover:border-[#0F4C5C] transition-colors"
              >
                <div className="space-y-2">
                  <h3 className="font-bold text-sm text-[#0F172A]">{srv.title}</h3>
                  <p className="text-xs text-[#64748B]">{srv.description}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] text-xs">
                  <span className="font-bold text-[#14B8A6]">
                    قیمت: {srv.price.toLocaleString("fa-IR")} تومان (توافقی) — تحویل{" "}
                    {srv.deliveryDays.toLocaleString("fa-IR")} روزه
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748B]">
                    <User className="w-3 h-3" />
                    {srv.sellerName || "فریلنسر"} • ثبت:{" "}
                    {new Date(srv.createdAt).toLocaleDateString("fa-IR")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {catFreelancers.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#0F172A]">
            فریلنسرهای متخصص {category.name} ({catFreelancers.length.toLocaleString("fa-IR")})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {catFreelancers.map((fl) => (
              <Link
                key={fl.id}
                href={`/freelancers/${fl.id}`}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex items-center justify-between gap-3 hover:border-[#0F4C5C] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Image
                    src={getAvatarUrl(fl.id)}
                    alt={fl.name}
                    width={40}
                    height={40}
                    sizes="40px"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="w-10 h-10 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0F172A] truncate">{fl.name}</div>
                    <div className="text-xs text-[#64748B] truncate">{fl.title}</div>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-[#B45309]">
                  <Star className="w-3.5 h-3.5 fill-current text-[#F59E0B]" />
                  {fl.ratingAvg.toLocaleString("fa-IR")}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

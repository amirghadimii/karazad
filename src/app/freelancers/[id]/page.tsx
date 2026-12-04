import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { users, services, reviews, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import DirectContact from "@/components/DirectContact";
import InviteFreelancerDialog from "@/components/InviteFreelancerDialog";
import { LazyFreelancerProfileClient as FreelancerProfileClient } from "@/components/DynamicClients";
import { getAvatarUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";
import { Star, MapPin, CheckCircle2, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!user) return { title: "فریلنسر یافت نشد | پروژه‌آزاد" };
  return {
    title: `${user.name} — ${user.title || "فریلنسر"} | پروژه‌آزاد`,
    description: user.bio || `پروفایل عمومی ${user.name} در پروژه‌آزاد`,
  };
}

export default async function FreelancerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [db, currentUser] = await Promise.all([getDb(), getCurrentUser()]);

  const [freelancer] = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!freelancer || freelancer.deletedAt || freelancer.isBlocked === 1) {
    notFound();
  }

  const [flServices, flReviews] = await Promise.all([
    db.select().from(services).where(eq(services.freelancerId, freelancer.id)),
    db
      .select()
      .from(reviews)
      .where(eq(reviews.revieweeId, freelancer.id))
      .orderBy(desc(reviews.createdAt)),
  ]);

  // The employer's open public projects, for the invite dialog.
  const openProjects =
    currentUser?.role === "employer"
      ? await db
          .select({ id: projects.id, title: projects.title })
          .from(projects)
          .where(
            and(
              eq(projects.employerId, currentUser.id),
              eq(projects.status, "open"),
              eq(projects.isPrivate, 0),
              isNull(projects.deletedAt)
            )
          )
          .orderBy(desc(projects.createdAt))
          .limit(20)
      : [];

  let skills: string[] = [];
  try {
    skills = JSON.parse(freelancer.skills || "[]");
  } catch {
    skills = [];
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--brand)]">خانه</Link>
        <span>/</span>
        <Link href="/freelancers" className="hover:text-[var(--brand)]">فریلنسرها</Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-medium">{freelancer.name}</span>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-editorial">
        <div className="flex items-center gap-4">
          <Image
            src={getAvatarUrl(freelancer.id, freelancer.avatar)}
            alt={freelancer.name}
            width={96}
            height={96}
            sizes="96px"
            priority
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="w-24 h-24 rounded-[16px] object-cover border border-[var(--border)] shrink-0"
          />
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-[var(--ink)]">
                {freelancer.name}
              </h1>
              <CheckCircle2 className="w-5 h-5 text-[var(--accent-interactive)] shrink-0" />
              {freelancer.ratingAvg >= 4.9 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--amber)]/15 text-[#92400E]">
                  فریلنسر برتر
                </span>
              )}
            </div>
            <p className="text-sm text-[var(--muted)]">
              {freelancer.title || "فریلنسر پروژه‌آزاد"}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)] tabular-nums">
              <span className="inline-flex items-center gap-1 font-bold text-[var(--ink)]">
                <Star className="w-4 h-4 fill-current text-[var(--amber)]" />
                {freelancer.ratingAvg.toLocaleString("fa-IR")} (
                {freelancer.ratingCount.toLocaleString("fa-IR")} نظر)
              </span>
              {freelancer.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {freelancer.city}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[var(--accent-interactive)]" />
                میانگین پاسخ: کمتر از ۲ ساعت
              </span>
            </div>
          </div>
        </div>
        <InviteFreelancerDialog
          freelancerId={freelancer.id}
          freelancerName={freelancer.name}
          isLoggedIn={Boolean(currentUser)}
          isEmployer={currentUser?.role === "employer"}
          openProjects={openProjects}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <aside className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-5 h-fit shadow-editorial">
          <h2 className="font-bold text-base text-[var(--ink)]">آمار و اطلاعات</h2>

          <div className="space-y-2.5 pt-3 border-t border-[var(--border)] text-sm tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">امتیاز میانگین</span>
              <span className="inline-flex items-center gap-1 font-bold text-[var(--ink)]">
                <Star className="w-4 h-4 fill-current text-[var(--amber)]" />
                {freelancer.ratingAvg.toLocaleString("fa-IR")} (
                {freelancer.ratingCount.toLocaleString("fa-IR")} نظر)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">پروژه‌های موفق</span>
              <span className="font-bold text-[var(--ink)]">
                {freelancer.completedProjects.toLocaleString("fa-IR")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">نرخ</span>
              <span className="font-bold text-[var(--brand)] text-xs">
                توافقی (تومان) — بدون درصد
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">میانگین پاسخ</span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink)]">
                <Clock className="w-3.5 h-3.5 text-[var(--accent-interactive)]" />
                کمتر از ۲ ساعت
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">عضویت</span>
              <span className="text-xs font-medium text-[var(--ink)]">
                {new Date(freelancer.createdAt).toLocaleDateString("fa-IR")}
              </span>
            </div>
            {freelancer.city && (
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted)]">شهر</span>
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink)]">
                  <MapPin className="w-3.5 h-3.5 text-[var(--muted)]" />
                  {freelancer.city}
                </span>
              </div>
            )}
          </div>

          <DirectContact
            name={freelancer.name}
            roleLabel="فریلنسر"
            mobile={currentUser ? freelancer.mobile : null}
            isLoggedIn={Boolean(currentUser)}
          />

          <InviteFreelancerDialog
            freelancerId={freelancer.id}
            freelancerName={freelancer.name}
            isLoggedIn={Boolean(currentUser)}
            isEmployer={currentUser?.role === "employer"}
            openProjects={openProjects}
            wide
          />
        </aside>

        <div className="lg:col-span-2">
          <FreelancerProfileClient
            bio={freelancer.bio}
            skills={skills}
            services={flServices}
            reviews={flReviews}
          />
        </div>
      </div>
    </div>
  );
}

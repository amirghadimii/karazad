import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users, services, reviews } from "@/db/schema";
import FreelancerProfileClient from "@/components/FreelancerProfileClient";
import { getAvatarUrl } from "@/lib/media";
import { Star, MapPin, CheckCircle2, Send, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!user) return { title: "فریلنسر یافت نشد | کارآزاد" };
  return {
    title: `${user.name} — ${user.title || "فریلنسر"} | کارآزاد`,
    description: user.bio || `پروفایل عمومی ${user.name} در کارآزاد`,
  };
}

export default async function FreelancerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await getDb();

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <aside className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-5 h-fit shadow-editorial">
          <div className="flex items-center gap-4">
            <img
              src={getAvatarUrl(freelancer.id)}
              alt={freelancer.name}
              className="w-16 h-16 rounded-full object-cover border border-[var(--border)] shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-extrabold text-[var(--ink)] truncate">
                  {freelancer.name}
                </h1>
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-interactive)] shrink-0" />
              </div>
              <p className="text-xs text-[var(--muted)] truncate">
                {freelancer.title || "فریلنسر کارآزاد"}
              </p>
              {freelancer.ratingAvg >= 4.9 && (
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--amber)]/15 text-[#92400E]">
                  فریلنسر برتر
                </span>
              )}
            </div>
          </div>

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

          <Link
            href="/new-project"
            className="h-11 w-full rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95"
          >
            <Send className="w-4 h-4" />
            دعوت به پروژه
          </Link>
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

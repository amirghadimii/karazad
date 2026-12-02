import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users, services, reviews } from "@/db/schema";
import FreelancerProfileClient from "@/components/FreelancerProfileClient";
import { getAvatarUrl } from "@/lib/media";
import { Star, MapPin, CheckCircle2, Send } from "lucide-react";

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
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <Link href="/" className="hover:text-[#0F4C5C]">خانه</Link>
        <span>/</span>
        <Link href="/freelancers" className="hover:text-[#0F4C5C]">فریلنسرها</Link>
        <span>/</span>
        <span className="text-[#0F172A] font-medium">{freelancer.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <aside className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 space-y-4 h-fit shadow-[0_1px_3px_rgba(15,23,42,.08)]">
          <div className="flex items-center gap-3">
            <img
              src={getAvatarUrl(freelancer.id)}
              alt={freelancer.name}
              className="w-14 h-14 rounded-full object-cover border border-[#E2E8F0] shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <h1 className="text-xl font-extrabold text-[#0F172A] truncate">
                {freelancer.name}
              </h1>
              <p className="text-sm text-[#64748B] truncate">
                {freelancer.title || "فریلنسر کارآزاد"}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E2E8F0] text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">امتیاز میانگین</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#B45309]">
                <Star className="w-4 h-4 fill-current text-[#F59E0B]" />
                {freelancer.ratingAvg.toLocaleString("fa-IR")} (
                {freelancer.ratingCount.toLocaleString("fa-IR")} نظر)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">پروژه‌های موفق</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#0F172A]">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6]" />
                {freelancer.completedProjects.toLocaleString("fa-IR")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">عضویت</span>
              <span className="text-[#0F172A] font-medium">
                {new Date(freelancer.createdAt).toLocaleDateString("fa-IR")}
              </span>
            </div>
            {freelancer.city && (
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">شهر</span>
                <span className="inline-flex items-center gap-1 text-[#0F172A]">
                  <MapPin className="w-4 h-4 text-[#64748B]" />
                  {freelancer.city}
                </span>
              </div>
            )}
          </div>

          <Link
            href="/projects/new"
            className="h-11 w-full rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95"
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

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { services, users, categories } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import ServiceOrderButton from "@/components/ServiceOrderButton";
import { Package, User, Tag } from "lucide-react";
import { getCategoryCoverUrl } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/image";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const db = await getDb();
  const [s] = await db.select({ title: services.title, description: services.description }).from(services).where(eq(services.id, id)).limit(1);
  if (!s) return { title: "خدمت یافت نشد | پروژه‌آزاد" };
  return {
    title: `${s.title} | پروژه‌آزاد`,
    description: s.description.slice(0, 150),
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [db, currentUser] = await Promise.all([getDb(), getCurrentUser()]);
  const [row] = await db
    .select({
      id: services.id,
      title: services.title,
      description: services.description,
      price: services.price,
      deliveryDays: services.deliveryDays,
      createdAt: services.createdAt,
      sellerId: users.id,
      sellerName: users.name,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(services)
    .leftJoin(users, eq(services.freelancerId, users.id))
    .leftJoin(categories, eq(services.categoryId, categories.id))
    .where(eq(services.id, id))
    .limit(1);

  if (!row) notFound();

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <Link href="/services" className="hover:text-[#0F4C5C]">خدمات آماده</Link>
        <span>/</span>
        <span className="text-[#0F172A] font-medium">{row.title}</span>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-5 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <div className="relative w-full h-44 rounded-[12px] border border-[#E2E8F0] overflow-hidden">
          <Image
            src={getCategoryCoverUrl(row.categorySlug)}
            alt={row.categoryName || row.title}
            fill
            sizes="(max-width: 800px) 100vw, 736px"
            priority
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {row.categoryName && (
            <Link
              href={`/categories/${row.categorySlug}`}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#0F4C5C]/10 text-[#0F4C5C] font-medium"
            >
              <Tag className="w-3.5 h-3.5" />
              {row.categoryName}
            </Link>
          )}
          <span className="inline-flex items-center gap-1 text-[#64748B]">
            <User className="w-3.5 h-3.5" />
            ارائه‌دهنده: {row.sellerName || "فریلنسر پروژه‌آزاد"}
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-[#0F172A]">{row.title}</h1>
        <p className="text-sm text-[#64748B] leading-7">{row.description}</p>
        <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] text-sm space-y-1">
          <div>
            قیمت:{" "}
            <span className="font-bold text-[#0F4C5C]">
              {row.price.toLocaleString("fa-IR")} تومان
            </span>{" "}
            (توافقی — تسویه خارج از سامانه)
          </div>
          <div className="text-xs text-[#64748B]">
            زمان تحویل: {row.deliveryDays.toLocaleString("fa-IR")} روز • تاریخ ثبت:{" "}
            {new Date(row.createdAt).toLocaleDateString("fa-IR")}
          </div>
        </div>
        <ServiceOrderButton serviceId={row.id} isLoggedIn={Boolean(currentUser)} />
      </div>
    </div>
  );
}

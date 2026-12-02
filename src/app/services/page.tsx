import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { services, users, categories } from "@/db/schema";
import { Package, User, Tag } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه خدمات آماده | کارآزاد",
  description:
    "سفارش مستقیم خدمات آماده فریلنسری بدون نیاز به ارسال پیشنهاد و بدون درصد معامله.",
};

export default async function ServicesPage() {
  const db = await getDb();
  const list = await db
    .select({
      id: services.id,
      title: services.title,
      description: services.description,
      price: services.price,
      deliveryDays: services.deliveryDays,
      createdAt: services.createdAt,
      sellerName: users.name,
      categoryName: categories.name,
    })
    .from(services)
    .leftJoin(users, eq(services.freelancerId, users.id))
    .leftJoin(categories, eq(services.categoryId, categories.id))
    .orderBy(desc(services.createdAt));

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          خدمات آماده کارآزاد
        </h1>
        <p className="text-sm text-[#64748B]">
          سفارش مستقیم و ورود به میزکار، بدون نیاز به ارسال پیشنهاد و بدون درصد معامله.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((s) => (
          <Link
            key={s.id}
            href={`/services/${s.id}`}
            className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between gap-4 hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
          >
            <div className="space-y-3">
              <div className="h-28 rounded-[10px] bg-gradient-to-l from-[#0F4C5C]/10 to-[#14B8A6]/15 flex items-center justify-center">
                <Package className="w-10 h-10 text-[#0F4C5C]" />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0F4C5C]/10 text-[#0F4C5C] font-medium">
                  <Tag className="w-3 h-3" />
                  {s.categoryName || "تخصصی"}
                </span>
                <span className="inline-flex items-center gap-1 text-[#64748B]">
                  <User className="w-3 h-3" />
                  {s.sellerName || "فریلنسر کارآزاد"}
                </span>
              </div>
              <h2 className="font-bold text-base text-[#0F172A]">{s.title}</h2>
              <p className="text-xs text-[#64748B] line-clamp-2">{s.description}</p>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-[#14B8A6]">
              <span>
                قیمت توافقی: {s.price.toLocaleString("fa-IR")} تومان — تحویل{" "}
                {s.deliveryDays.toLocaleString("fa-IR")} روزه
              </span>
              <span className="text-[11px] font-normal text-[#64748B]">
                ثبت: {new Date(s.createdAt).toLocaleDateString("fa-IR")}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

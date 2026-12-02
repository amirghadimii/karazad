import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import { Package } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه خدمات آماده | کارآزاد",
  description:
    "سفارش مستقیم خدمات آماده فریلنسری بدون نیاز به ارسال پیشنهاد و بدون درصد معامله.",
};

export default async function ServicesPage() {
  const db = await getDb();
  const list = await db.select().from(services).orderBy(desc(services.createdAt));

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          خدمات آماده کارآزاد
        </h1>
        <p className="text-sm text-[#64748B]">
          سفارش مستقیم و ورود به میزکار، بدون نیاز به ارسال پیشنهاد.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((s) => (
          <Link
            key={s.id}
            href={`/services/${s.id}`}
            className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-3 hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
          >
            <div className="flex items-center gap-2 font-bold text-base text-[#0F172A]">
              <Package className="w-4 h-4 text-[#0F4C5C]" />
              {s.title}
            </div>
            <p className="text-xs text-[#64748B]">{s.description}</p>
            <div className="text-xs font-bold text-[#14B8A6]">
              قیمت توافقی: {s.price.toLocaleString("fa-IR")} تومان — تحویل{" "}
              {s.deliveryDays.toLocaleString("fa-IR")} روزه
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

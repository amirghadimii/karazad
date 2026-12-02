import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import ServiceOrderButton from "@/components/ServiceOrderButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "جزئیات خدمت آماده | کارآزاد",
};

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await getDb();
  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, id))
    .limit(1);

  if (!service) notFound();

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <Link href="/services" className="hover:text-[#0F4C5C]">خدمات آماده</Link>
        <span>/</span>
        <span className="text-[#0F172A] font-medium">{service.title}</span>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-5 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">{service.title}</h1>
        <p className="text-sm text-[#64748B] leading-7">{service.description}</p>
        <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] text-sm space-y-1">
          <div>
            قیمت توافقی:{" "}
            <span className="font-bold text-[#0F4C5C]">
              {service.price.toLocaleString("fa-IR")} تومان
            </span>{" "}
            (تسویه خارج از سامانه)
          </div>
          <div className="text-xs text-[#64748B]">
            زمان تحویل: {service.deliveryDays.toLocaleString("fa-IR")} روز
          </div>
        </div>
        <ServiceOrderButton serviceId={service.id} />
      </div>
    </div>
  );
}

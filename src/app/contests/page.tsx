import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { contests } from "@/db/schema";
import { Award } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مسابقات طراحی و خلاقیت | کارآزاد",
  description:
    "شرکت در مسابقات کارآزاد و ارسال طرح؛ جایزه توافقی خارج از سامانه و مستقیم به برنده پرداخت می‌شود.",
};

export default async function ContestsPage() {
  const db = await getDb();
  const list = await db.select().from(contests).orderBy(desc(contests.createdAt));

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          مسابقات کارآزاد
        </h1>
        <p className="text-sm text-[#64748B]">
          طرح خود را ارسال کنید — جایزه توافقی خارج از سامانه و بدون درصد معامله پرداخت می‌شود.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((c) => (
          <Link
            key={c.id}
            href={`/contests/${c.id}`}
            className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-3 hover:border-[#0F4C5C] transition-colors shadow-[0_1px_3px_rgba(15,23,42,.08)]"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-bold text-base text-[#0F172A]">{c.title}</h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  c.status === "open"
                    ? "bg-[#16A34A]/15 text-[#16A34A]"
                    : "bg-[#64748B]/15 text-[#64748B]"
                }`}
              >
                {c.status === "open" ? "باز" : "تکمیل‌شده"}
              </span>
            </div>
            <p className="text-xs text-[#64748B] line-clamp-2">{c.description}</p>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#F59E0B]">
              <Award className="w-4 h-4" />
              جایزه توافقی: {c.prizeAmount.toLocaleString("fa-IR")} تومان
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "راهنمای استفاده از کارآزاد | کارآزاد",
  description:
    "راهنمای گام‌به‌گام ثبت پروژه، ارسال پیشنهاد، توافق، تحویل کار و ثبت امتیاز در کارآزاد.",
};

export default function HelpPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          راهنمای استفاده از کارآزاد
        </h1>

        <div className="p-4 rounded-[10px] bg-[#14B8A6]/10 border border-[#14B8A6]/30 text-sm font-medium text-[#0F4C5C]">
          یادآوری مهم: کارآزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است.
        </div>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">برای کارفرمایان</h2>
          <ol className="list-decimal list-inside space-y-1.5 text-[#64748B]">
            <li>از بخش <Link href="/projects/new" className="text-[#0F4C5C] font-medium">ثبت پروژه</Link>، عنوان، دسته‌بندی، بودجه توافقی و مهلت را وارد کنید.</li>
            <li>پیشنهادهای فریلنسرها را بررسی کرده و بهترین گزینه را برای شروع توافق انتخاب کنید.</li>
            <li>در میزکار پروژه با فریلنسر گفتگو کنید، فایل‌های تحویلی را ببینید و در پایان امتیاز دهید.</li>
          </ol>
        </section>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">برای فریلنسرها</h2>
          <ol className="list-decimal list-inside space-y-1.5 text-[#64748B]">
            <li>پروفایل خود را با مهارت‌ها و نمونه‌کارها تکمیل کنید.</li>
            <li>در پروژه‌های باز پیشنهاد با مبلغ توافقی و زمان تحویل بفرستید یا در مسابقات شرکت کنید.</li>
            <li>پس از تایید کارفرما، کار را در میزکار تحویل دهید و امتیاز دوطرفه دریافت کنید.</li>
          </ol>
        </section>
      </div>
    </div>
  );
}

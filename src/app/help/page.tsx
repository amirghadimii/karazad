import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "راهنما و سوالات متداول | پروژه‌آزاد",
  description:
    "راهنمای گام‌به‌گام ثبت پروژه، ارسال پیشنهاد، توافق، تحویل کار، سوالات متداول و پشتیبانی در پروژه‌آزاد.",
};

const FAQS = [
  {
    q: "آیا پروژه‌آزاد از پروژه‌ها کمیسیون می‌گیرد؟",
    a: "خیر. پروژه‌آزاد در حال حاضر کاملاً رایگان است و هیچ درصدی از مبلغ پروژه‌ها کسر نمی‌شود.",
  },
  {
    q: "پرداخت و تسویه چگونه انجام می‌شود؟",
    a: "پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است. مبلغ درج‌شده در پروژه و پیشنهاد فقط قیمت توافقی است.",
  },
  {
    q: "اگر کار نیاز به اصلاح داشت چه می‌شود؟",
    a: "کارفرما می‌تواند در میزکار پروژه تا ۳ دور درخواست اصلاح ثبت کند. در صورت ادامه اختلاف، مدیر سامانه رای فنی بدون جابه‌جایی پول صادر می‌کند.",
  },
];

export default function HelpPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          راهنمای استفاده از پروژه‌آزاد
        </h1>

        <div className="p-4 rounded-[10px] bg-[#14B8A6]/10 border border-[#14B8A6]/30 text-sm font-medium text-[#0F4C5C]">
          یادآوری مهم: پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است.
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="space-y-2 text-sm leading-7">
            <h2 className="text-lg font-bold text-[#0F172A]">برای کارفرمایان</h2>
            <ol className="list-decimal list-inside space-y-1.5 text-[#64748B]">
              <li>از بخش <Link href="/new-project" className="text-[#0F4C5C] font-medium">ثبت پروژه</Link>، عنوان، دسته‌بندی، بودجه توافقی و مهلت را وارد کنید.</li>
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

        <section className="space-y-3 pt-4 border-t border-[#E2E8F0]">
          <h2 className="text-lg font-bold text-[#0F172A]">سوالات متداول (FAQ)</h2>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <div key={item.q} className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <h3 className="font-bold text-sm text-[#0F172A]">{item.q}</h3>
                <p className="text-xs text-[#64748B] leading-6">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="support" className="p-4 rounded-[10px] bg-[#0F4C5C]/5 border border-[#0F4C5C]/20 text-sm space-y-1">
          <div className="font-bold text-[#0F4C5C]">پشتیبانی پروژه‌آزاد</div>
          <p className="text-xs text-[#64748B]">
            در صورت نیاز به راهنمایی بیشتر به{" "}
            <span dir="ltr" className="font-medium text-[#0F4C5C]">support@projeazad.ir</span>{" "}
            ایمیل بزنید.
          </p>
        </section>
      </div>
    </div>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "قوانین و شرایط استفاده | پروژه‌آزاد",
  description:
    "قوانین و مقررات استفاده از پلتفرم پروژه‌آزاد. پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است.",
};

export default function TermsPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
            قوانین و شرایط استفاده از پروژه‌آزاد
          </h1>
          <span className="text-xs text-[#64748B]">نسخه ۲٫۰ • تاریخ اجرا: ۱۴۰۵/۰۹/۱۱</span>
        </div>

        <div className="p-4 rounded-[10px] bg-[#0F4C5C]/5 border border-[#0F4C5C]/20 text-sm font-medium text-[#0F4C5C]">
          اصل شفافیت مالی پروژه‌آزاد: پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است.
        </div>

        <section className="space-y-2 text-sm text-[#0F172A] leading-7">
          <h2 className="text-lg font-bold">۱. ماهیت پلتفرم</h2>
          <p className="text-[#64748B]">
            پروژه‌آزاد یک بستر آنلاین برای آشنایی، توافق و همکاری مستقیم بین کارفرمایان و فریلنسرهاست. سامانه هیچ نقشی در دریافت، نگهداری، امانت‌داری یا انتقال وجه بین کاربران ندارد.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#0F172A] leading-7">
          <h2 className="text-lg font-bold">۲. توافق و تسویه</h2>
          <p className="text-[#64748B]">
            مبلغ درج‌شده در پروژه‌ها، پیشنهادها، مسابقات و خدمات آماده صرفاً مبلغ توافقی بین کارفرما و فریلنسر است. زمان و روش پرداخت و تسویه به‌طور مستقیم خارج از سامانه و با مسئولیت خود طرفین انجام می‌شود.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#0F172A] leading-7">
          <h2 className="text-lg font-bold">۳. داوری و اختلاف‌ها (بدون پول)</h2>
          <p className="text-[#64748B]">
            در صورت بروز اختلاف بر سر تحویل یا کیفیت کار، هر پروژه تا سقف ۳ دور اصلاح دارد و پس از آن مدیر سامانه بر اساس مستندات داخل میزکار یکی از سه رای «ادامه با اصلاح»، «تکمیل با تایید» یا «فسخ توافق» را صادر می‌کند. این رای جنبه فنی و توافقی دارد و هیچ جابه‌جایی مالی در سامانه انجام نمی‌شود.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#0F172A] leading-7">
          <h2 className="text-lg font-bold">۴. رفتار حرفه‌ای و مسدودسازی</h2>
          <p className="text-[#64748B]">
            ارسال محتوای غیرقانونی، کلاهبرداری، ایجاد حساب‌های جعلی یا نقض حقوق دیگران موجب مسدود شدن حساب کاربری توسط مدیر سامانه خواهد شد.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[#0F172A] leading-7 pt-2 border-t border-[#E2E8F0]">
          <h2 className="text-lg font-bold">۵. ارتباط و پشتیبانی</h2>
          <p className="text-[#64748B]">
            برای طرح سوالات حقوقی یا گزارش تخلف می‌توانید از طریق ایمیل{" "}
            <span dir="ltr" className="font-medium text-[#0F4C5C]">support@projeazad.ir</span>{" "}
            با تیم پروژه‌آزاد در ارتباط باشید.
          </p>
        </section>
      </div>
    </div>
  );
}

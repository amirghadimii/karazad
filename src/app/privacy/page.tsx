import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "حریم خصوصی | پروژه‌آزاد",
  description:
    "سیاست حفظ حریم خصوصی کاربران در پلتفرم پروژه‌آزاد و نحوه نگهداری داده‌های حساب کاربری و پروژه‌ها.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
            حریم خصوصی کاربران در پروژه‌آزاد
          </h1>
          <span className="text-xs text-[#64748B]">تاریخ اجرا: ۱۴۰۵/۰۹/۱۱</span>
        </div>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">۱. اطلاعاتی که دریافت می‌کنیم</h2>
          <p className="text-[#64748B]">
            برای ساخت حساب کاربری و استفاده از امکانات پروژه‌آزاد، اطلاعاتی مانند نام، نام کاربری، شماره موبایل، عنوان شغلی، مهارت‌ها و سوابق پروژه‌های شما در سامانه ذخیره می‌شود. ایمیل دریافت نمی‌شود. رمز عبور شما به‌صورت هش‌شده نگهداری می‌شود و برای هیچ‌کس قابل مشاهده نیست.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">۲. عدم نگهداری اطلاعات بانکی</h2>
          <p className="text-[#64748B]">
            پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است؛ بنابراین هیچ اطلاعات بانکی، شماره کارت یا تراکنش مالی بین کاربران در سامانه ثبت و نگهداری نمی‌شود.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">۳. کوکی‌ها و نشست کاربری</h2>
          <p className="text-[#64748B]">
            پروژه‌آزاد تنها از کوکی امضاشده نشست (`karazad_session`) برای حفظ وضعیت ورود شما استفاده می‌کند و از کوکی‌های تبلیغاتی یا ردیابی شخص ثالث استفاده نمی‌کند.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">۴. حقوق کاربران و تماس</h2>
          <p className="text-[#64748B]">
            شما می‌توانید هر زمان درخواست ویرایش یا حذف حساب کاربری خود را از طریق ایمیل{" "}
            <span dir="ltr" className="font-medium text-[#0F4C5C]">support@projeazad.ir</span>{" "}
            ثبت کنید.
          </p>
        </section>
      </div>
    </div>
  );
}

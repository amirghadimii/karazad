import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "حریم خصوصی | کارآزاد",
  description:
    "سیاست حفظ حریم خصوصی کاربران در پلتفرم کارآزاد و نحوه نگهداری داده‌های حساب کاربری و پروژه‌ها.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 md:p-8 space-y-6 shadow-[0_1px_3px_rgba(15,23,42,.08)]">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
          حریم خصوصی کاربران در کارآزاد
        </h1>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">۱. اطلاعاتی که دریافت می‌کنیم</h2>
          <p className="text-[#64748B]">
            برای ساخت حساب کاربری و استفاده از امکانات کارآزاد، اطلاعاتی مانند نام، ایمیل، عنوان شغلی، مهارت‌ها و سوابق پروژه‌های شما در سامانه ذخیره می‌شود. رمز عبور شما به‌صورت هش‌شده نگهداری می‌شود و برای هیچ‌کس قابل مشاهده نیست.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">۲. عدم نگهداری اطلاعات بانکی</h2>
          <p className="text-[#64748B]">
            کارآزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه و مسئولیت طرفین است؛ بنابراین هیچ اطلاعات بانکی، شماره کارت یا تراکنش مالی بین کاربران در سامانه ثبت و نگهداری نمی‌شود.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-7">
          <h2 className="text-lg font-bold text-[#0F172A]">۳. نمایش اطلاعات تماس</h2>
          <p className="text-[#64748B]">
            ایمیل و اطلاعات تماس کاربران پیش از ثبت توافق در پروفایل عمومی نمایش داده نمی‌شود و ارتباط اولیه از طریق میزکار و پیام‌های داخل سامانه انجام می‌گیرد.
          </p>
        </section>
      </div>
    </div>
  );
}

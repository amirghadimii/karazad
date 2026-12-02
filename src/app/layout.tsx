import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import HeaderNav from "@/components/HeaderNav";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "کارآزاد | بازار کار آنلاین فریلنسری بدون درصد معامله",
  description:
    "کارآزاد پلتفرم آزاد فریلنسری ایرانی است. کارفرما و فریلنسر مستقیم با هم کار می‌کنند؛ بدون درصد معامله و بدون واسطه‌گری مالی.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <HeaderNav isAdmin={user?.role === "admin"} isLoggedIn={Boolean(user)} />

        <main className="flex-1">{children}</main>

        <footer className="bg-white border-t border-[#E2E8F0]">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div className="space-y-3">
              <div className="font-extrabold text-base text-[#0F4C5C]">کارآزاد</div>
              <p className="text-xs text-[#64748B] leading-6">
                بازار کار آنلاین فریلنسری بدون درصد معامله. کارآزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه است.
              </p>
              <div className="text-xs text-[#64748B]" dir="ltr">
                support@karazad.ir
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-bold text-[#0F172A]">خدمات و بخش‌ها</div>
              <ul className="space-y-1.5 text-xs text-[#64748B]">
                <li><Link href="/projects" className="hover:text-[#0F4C5C]">پروژه‌ها</Link></li>
                <li><Link href="/freelancers" className="hover:text-[#0F4C5C]">فریلنسرها</Link></li>
                <li><Link href="/contests" className="hover:text-[#0F4C5C]">مسابقات</Link></li>
                <li><Link href="/services" className="hover:text-[#0F4C5C]">خدمات آماده</Link></li>
                <li><Link href="/pro" className="hover:text-[#0F4C5C]">حساب حرفه‌ای</Link></li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-bold text-[#0F172A]">دسته‌بندی‌ها</div>
              <ul className="space-y-1.5 text-xs text-[#64748B]">
                <li><Link href="/categories/dev-and-it" className="hover:text-[#0F4C5C]">توسعه نرم‌افزار و آی‌تی</Link></li>
                <li><Link href="/categories/design-and-creativity" className="hover:text-[#0F4C5C]">طراحی و خلاقیت</Link></li>
                <li><Link href="/categories/content-and-translation" className="hover:text-[#0F4C5C]">محتوا و ترجمه</Link></li>
                <li><Link href="/categories/marketing-and-sales" className="hover:text-[#0F4C5C]">بازاریابی و فروش</Link></li>
                <li><Link href="/categories" className="hover:text-[#0F4C5C]">همه دسته‌ها</Link></li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-bold text-[#0F172A]">راهنما و قوانین</div>
              <ul className="space-y-1.5 text-xs text-[#64748B]">
                <li><Link href="/help" className="hover:text-[#0F4C5C]">راهنما و پشتیبانی</Link></li>
                <li><Link href="/terms" className="hover:text-[#0F4C5C]">قوانین و شرایط</Link></li>
                <li><Link href="/privacy" className="hover:text-[#0F4C5C]">حریم خصوصی</Link></li>
                <li><Link href="/about" className="hover:text-[#0F4C5C]">درباره ما و تماس</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#E2E8F0] py-4 text-center text-xs text-[#64748B]">
            © ۱۴۰۵ کارآزاد — تمامی حقوق محفوظ است. کار را آزادانه انجام بده، بدون درصد معامله.
          </div>
        </footer>
      </body>
    </html>
  );
}

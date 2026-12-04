import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import HeaderNav from "@/components/HeaderNav";
import DeferredStyles from "@/components/DeferredStyles";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import InstallPromptBanner from "@/components/InstallPromptBanner";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "پروژه‌آزاد | بازار کار آنلاین فریلنسری بدون درصد معامله",
  description:
    "پروژه‌آزاد پلتفرم آزاد فریلنسری ایرانی است. کارفرما و فریلنسر مستقیم با هم کار می‌کنند؛ بدون درصد معامله و بدون واسطه‌گری مالی.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta name="theme-color" content="#0F4C5C" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="پروژه‌آزاد" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/fonts/Vazirmatn-Regular.woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/fonts/Vazirmatn-Bold.woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
        <DeferredStyles />
        <ServiceWorkerRegister />
        <InstallPromptBanner />
        <HeaderNav isAdmin={user?.role === "admin"} isLoggedIn={Boolean(user)} />

        <main className="flex-1">{children}</main>

        <footer className="bg-[var(--dark-band)] text-[#E7E0D4] pb-20 md:pb-0">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div className="space-y-3">
              <div className="font-extrabold text-lg text-white">پروژه‌آزاد</div>
              <p className="text-xs text-[#CBD5E1] leading-6">
                بازار کار آنلاین فریلنسری بدون درصد معامله. پروژه‌آزاد پولی بین کاربران جابه‌جا نمی‌کند و تسویه خارج از سامانه است.
              </p>
              <div className="space-y-1 text-xs text-[#CBD5E1] pt-1">
                <div>
                  ایمیل پشتیبانی:{" "}
                  <bdi dir="ltr" className="text-white font-medium">
                    support@projeazad.ir
                  </bdi>
                </div>
                <div>ساعات پاسخ‌گویی: شنبه تا پنجشنبه، ۹ تا ۱۸</div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="font-bold text-white">خدمات و بخش‌ها</div>
              <ul className="space-y-2 text-xs text-[#CBD5E1]">
                <li><Link href="/projects" className="hover:text-white transition-colors">پروژه‌ها</Link></li>
                <li><Link href="/freelancers" className="hover:text-white transition-colors">فریلنسرها</Link></li>
                <li><Link href="/contests" className="hover:text-white transition-colors">مسابقات</Link></li>
                <li><Link href="/services" className="hover:text-white transition-colors">خدمات آماده</Link></li>
                <li><Link href="/pro" className="hover:text-white transition-colors">حساب حرفه‌ای</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-bold text-white">دسته‌بندی‌ها</div>
              <ul className="space-y-2 text-xs text-[#CBD5E1]">
                <li><Link href="/categories/dev-and-it" className="hover:text-white transition-colors">توسعه نرم‌افزار و آی‌تی</Link></li>
                <li><Link href="/categories/design-and-creativity" className="hover:text-white transition-colors">طراحی و خلاقیت</Link></li>
                <li><Link href="/categories/content-and-translation" className="hover:text-white transition-colors">محتوا و ترجمه</Link></li>
                <li><Link href="/categories/marketing-and-sales" className="hover:text-white transition-colors">بازاریابی و فروش</Link></li>
                <li><Link href="/categories" className="hover:text-white transition-colors">همه دسته‌ها</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-bold text-white">راهنما و قوانین</div>
              <ul className="space-y-2 text-xs text-[#CBD5E1]">
                <li><Link href="/help" className="hover:text-white transition-colors">راهنما و پشتیبانی</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">قوانین و شرایط</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">حریم خصوصی</Link></li>
                <li><Link href="/about" className="hover:text-white transition-colors">درباره ما و تماس</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-[#CBD5E1]">
            © ۱۴۰۵ پروژه‌آزاد — تمامی حقوق محفوظ است. کار را آزادانه انجام بده، بدون درصد معامله.
          </div>
        </footer>

        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-sm border-t border-[var(--border)] p-3">
          <Link
            href="/new-project"
            className="w-full h-11 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold inline-flex items-center justify-center"
          >
            ثبت پروژه رایگان — بدون درصد
          </Link>
        </div>
      </body>
    </html>
  );
}

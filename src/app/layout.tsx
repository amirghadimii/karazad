import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "کارآزاد | بازار کار آنلاین فریلنسری بدون درصد معامله",
  description:
    "کارآزاد پلتفرم آزاد فریلنسری ایرانی است. کارفرما و فریلنسر مستقیم با هم کار می‌کنند؛ بدون درصد معامله و بدون واسطه‌گری مالی.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2 font-extrabold text-xl text-[#0F4C5C]">
              <span>کارآزاد</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#0F172A]">
              <Link href="/categories" className="hover:text-[#0F4C5C] transition-colors">
                دسته‌بندی‌ها
              </Link>
              <Link href="/projects" className="hover:text-[#0F4C5C] transition-colors">
                پروژه‌ها
              </Link>
              <Link href="/freelancers" className="hover:text-[#0F4C5C] transition-colors">
                فریلنسرها
              </Link>
              <Link href="/contests" className="hover:text-[#0F4C5C] transition-colors">
                مسابقات
              </Link>
              <Link href="/services" className="hover:text-[#0F4C5C] transition-colors">
                خدمات آماده
              </Link>
              <Link href="/admin" className="hover:text-[#0F4C5C] transition-colors">
                پنل مدیر
              </Link>
            </nav>
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="px-4 h-10 inline-flex items-center justify-center rounded-[10px] border border-[#E2E8F0] text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                ورود
              </Link>
              <Link
                href="/projects/new"
                className="px-4 h-10 inline-flex items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold hover:opacity-95"
              >
                ثبت پروژه
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-white border-t border-[#E2E8F0] mt-12">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[#64748B]">
            <p>کارآزاد — کار را آزادانه انجام بده، بدون درصد معامله.</p>
            <div className="flex items-center gap-4">
              <Link href="/terms" className="hover:text-[#0F4C5C]">قوانین</Link>
              <Link href="/privacy" className="hover:text-[#0F4C5C]">حریم خصوصی</Link>
              <Link href="/help" className="hover:text-[#0F4C5C]">راهنما</Link>
              <Link href="/about" className="hover:text-[#0F4C5C]">درباره ما</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

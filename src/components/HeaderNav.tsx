"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Search, LogOut } from "lucide-react";
import ProjeAzadLogo from "@/components/ProjeAzadLogo";

const BASE_LINKS = [
  { href: "/categories", label: "دسته‌بندی‌ها" },
  { href: "/projects", label: "پروژه‌ها" },
  { href: "/freelancers", label: "فریلنسرها" },
  { href: "/contests", label: "مسابقات" },
  { href: "/services", label: "خدمات آماده" },
];

export default function HeaderNav({
  isAdmin = false,
  isLoggedIn = false,
}: {
  isAdmin?: boolean;
  isLoggedIn?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isHome = pathname === "/";

  const navLinks = [
    ...BASE_LINKS,
    ...(isLoggedIn ? [{ href: "/messages", label: "پیام‌ها" }] : []),
    ...(isAdmin ? [{ href: "/admin", label: "پنل مدیر" }] : []),
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--border)]">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-[72px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="باز کردن منو"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden w-10 h-10 rounded-[8px] border border-[var(--border)] inline-flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link href="/" className="flex items-center min-h-[44px] shrink-0">
            <ProjeAzadLogo size={34} />
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-[15px] font-medium text-[var(--ink)]">
          {navLinks.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors py-1 ${
                  active
                    ? "text-[var(--brand)] font-bold"
                    : "text-[var(--ink)] hover:text-[var(--brand)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {!isHome && (
            <Link
              href="/projects"
              aria-label="جست‌وجوی پروژه‌ها"
              className="w-10 h-10 rounded-[8px] border border-[var(--border)] inline-flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors"
            >
              <Search className="w-4 h-4" />
            </Link>
          )}
          {!isLoggedIn ? (
            <Link
              href="/auth/login"
              className="px-3.5 md:px-4 h-10 inline-flex items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs md:text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors"
            >
              ورود
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 h-10 inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border)] text-xs font-medium text-[var(--danger)] hover:bg-[var(--surface-muted)] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              خروج
            </button>
          )}
          <Link
            href="/new-project"
            className="px-3.5 md:px-5 h-10 inline-flex items-center justify-center rounded-[8px] bg-[var(--brand)] text-white text-xs md:text-sm font-bold hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            ثبت پروژه
          </Link>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 space-y-1">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2.5 px-2 rounded-[8px] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)] hover:text-[var(--brand)]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

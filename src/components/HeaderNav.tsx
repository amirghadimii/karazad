"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Search, LogOut } from "lucide-react";
import KarAzadLogo from "@/components/KarAzadLogo";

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
    <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="منو"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden w-9 h-9 rounded-[8px] border border-[#E2E8F0] inline-flex items-center justify-center text-[#0F172A]"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <Link href="/" className="flex items-center">
            <KarAzadLogo size={32} />
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#0F172A]">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-[#0F4C5C] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!isHome && (
            <Link
              href="/projects"
              aria-label="جست‌وجوی پروژه‌ها"
              className="w-9 h-9 rounded-[8px] border border-[#E2E8F0] inline-flex items-center justify-center text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              <Search className="w-4 h-4" />
            </Link>
          )}
          {!isLoggedIn ? (
            <Link
              href="/auth/login"
              className="px-3 md:px-4 h-9 md:h-10 inline-flex items-center justify-center rounded-[10px] border border-[#E2E8F0] text-xs md:text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              ورود
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 h-9 md:h-10 inline-flex items-center justify-center gap-1 rounded-[10px] border border-[#E2E8F0] text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/5"
            >
              <LogOut className="w-3.5 h-3.5" />
              خروج
            </button>
          )}
          <Link
            href="/new-project"
            className="px-3 md:px-4 h-9 md:h-10 inline-flex items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-xs md:text-sm font-bold hover:opacity-95 whitespace-nowrap"
          >
            ثبت پروژه
          </Link>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm font-medium text-[#0F172A] hover:text-[#0F4C5C]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export default function HeroSearchForm() {
  const router = useRouter();
  const [scope, setScope] = useState<"projects" | "freelancers" | "services">("projects");
  const [q, setQ] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    const target = `/${scope}${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ""}`;
    router.push(target);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-editorial max-w-2xl w-full"
    >
      <select
        value={scope}
        onChange={(e) =>
          setScope(e.target.value as "projects" | "freelancers" | "services")
        }
        aria-label="محدوده جست‌وجو"
        className="h-10 sm:h-11 ps-2.5 sm:ps-4 pe-2 sm:pe-3 rounded-full bg-[var(--surface-muted)] text-xs sm:text-sm font-medium text-[var(--ink)] focus:outline-none shrink-0"
      >
        <option value="projects">پروژه‌ها</option>
        <option value="freelancers">فریلنسرها</option>
        <option value="services">خدمات</option>
      </select>
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="جست‌وجو (لوگو، سایت...)"
        className="flex-1 min-w-0 h-10 sm:h-11 px-2 sm:px-3 bg-transparent text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
      />
      <button
        type="submit"
        aria-label="جست‌وجو"
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[var(--accent-interactive)] text-white inline-flex items-center justify-center hover:opacity-95 transition-opacity shrink-0"
      >
        <Search className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>
    </form>
  );
}

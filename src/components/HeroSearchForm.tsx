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
      className="flex items-center gap-2 p-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-editorial max-w-2xl"
    >
      <select
        value={scope}
        onChange={(e) =>
          setScope(e.target.value as "projects" | "freelancers" | "services")
        }
        aria-label="محدوده جست‌وجو"
        className="h-11 ps-4 pe-3 rounded-full bg-[var(--surface-muted)] text-xs sm:text-sm font-medium text-[var(--ink)] focus:outline-none shrink-0"
      >
        <option value="projects">پروژه‌ها</option>
        <option value="freelancers">فریلنسرها</option>
        <option value="services">خدمات</option>
      </select>
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="چه کاری می‌خواهید انجام شود؟ (لوگو، سایت، سئو...)"
        className="flex-1 min-w-0 h-11 px-3 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
      />
      <button
        type="submit"
        aria-label="جست‌وجو"
        className="w-11 h-11 rounded-full bg-[var(--accent-interactive)] text-white inline-flex items-center justify-center hover:opacity-95 transition-opacity shrink-0"
      >
        <Search className="w-5 h-5" />
      </button>
    </form>
  );
}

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
      className="flex flex-col sm:flex-row gap-2 max-w-2xl"
    >
      <select
        value={scope}
        onChange={(e) =>
          setScope(e.target.value as "projects" | "freelancers" | "services")
        }
        aria-label="محدوده جست‌وجو"
        className="h-12 px-3 rounded-[10px] border border-[#E2E8F0] bg-white text-sm font-medium text-[#0F172A] focus:outline-none focus:border-[#0F4C5C]"
      >
        <option value="projects">پروژه‌ها</option>
        <option value="freelancers">فریلنسرها</option>
        <option value="services">خدمات آماده</option>
      </select>
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-[#64748B] absolute right-3.5 top-4" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جست‌وجو (مثلاً طراحی سایت، لوگو، سئو)..."
          className="w-full h-12 pr-10 pl-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-sm focus:outline-none focus:border-[#0F4C5C] focus:bg-white"
        />
      </div>
      <button
        type="submit"
        className="h-12 px-6 rounded-[10px] bg-[#0F4C5C] text-white font-bold text-sm hover:opacity-95 shrink-0"
      >
        جست‌وجو
      </button>
    </form>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface CategoryOption {
  id: string;
  name: string;
}

export interface FreelancerOption {
  id: string;
  name: string;
  title?: string | null;
  ratingAvg?: number;
  completedProjects?: number;
}

export default function NewProjectForm({
  categories,
  initialFreelancer,
}: {
  categories: CategoryOption[];
  initialFreelancer?: FreelancerOption | null;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "cat-dev");
  const [description, setDescription] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [deadline, setDeadline] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [isPrivate, setIsPrivate] = useState(Boolean(initialFreelancer));
  const [freelancerQuery, setFreelancerQuery] = useState(
    initialFreelancer?.name || ""
  );
  const [freelancerResults, setFreelancerResults] = useState<FreelancerOption[]>([]);
  const [selectedFreelancer, setSelectedFreelancer] =
    useState<FreelancerOption | null>(initialFreelancer || null);
  const [searching, setSearching] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPrivate) return;
    if (selectedFreelancer && freelancerQuery === selectedFreelancer.name) {
      setFreelancerResults([]);
      return;
    }
    if (freelancerQuery.trim().length < 2) {
      setFreelancerResults([]);
      return;
    }
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/freelancers/search?q=${encodeURIComponent(freelancerQuery.trim())}`
        );
        const data = (await res.json()) as { freelancers?: FreelancerOption[] };
        setFreelancerResults(res.ok ? data.freelancers || [] : []);
      } catch {
        setFreelancerResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [freelancerQuery, isPrivate, selectedFreelancer]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (title.trim().length < 10) {
      setError("عنوان پروژه باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }
    const minB = Number(budgetMin);
    const maxB = Number(budgetMax);
    if (!minB || minB <= 0 || !maxB || maxB < minB) {
      setError("بودجه توافقی باید بزرگ‌تر از صفر و معتبر باشد.");
      return;
    }
    if (deadline && new Date(deadline).getTime() <= Date.now()) {
      setError("مهلت انجام پروژه باید در آینده باشد.");
      return;
    }
    if (isPrivate && !selectedFreelancer) {
      setError("برای پروژه خصوصی، یک فریلنسر انتخاب کنید.");
      return;
    }

    setLoading(true);
    try {
      const skills = skillsText
        .split("،")
        .join(",")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categoryId,
          description,
          budgetMin: minB,
          budgetMax: maxB,
          deadline: deadline ? new Date(deadline).toISOString() : undefined,
          skills,
          isPrivate,
          invitedFreelancerId: isPrivate ? selectedFreelancer?.id : undefined,
        }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ثبت پروژه");
        return;
      }
      router.push(`/projects/${data.id}`);
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-5 shadow-editorial"
    >
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          عنوان پروژه (حداقل ۱۰ کاراکتر)
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثلاً طراحی وب‌سایت فروشگاهی با Next.js"
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A]">
            دسته‌بندی
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A]">
            مهلت انجام (تاریخ آینده)
          </label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A]">
            حداقل بودجه توافقی (تومان)
          </label>
          <input
            type="number"
            required
            min={1}
            value={budgetMin}
            onChange={(e) => setBudgetMin(e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A]">
            حداکثر بودجه توافقی (تومان)
          </label>
          <input
            type="number"
            required
            min={1}
            value={budgetMax}
            onChange={(e) => setBudgetMax(e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          مهارت‌های مورد نیاز (با ویرگول جدا کنید)
        </label>
        <input
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="Next.js, TypeScript, Tailwind CSS"
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          توضیحات کامل پروژه
        </label>
        <textarea
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="نیازمندی‌ها و خروجی مورد انتظار را دقیق بنویسید..."
          className="w-full p-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
      </div>

      {error && (
        <div className="p-3 rounded-[10px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-medium">
          {error}
        </div>
      )}

      <div className="p-4 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => {
              setIsPrivate(e.target.checked);
              if (!e.target.checked) {
                setSelectedFreelancer(null);
                setFreelancerQuery("");
                setFreelancerResults([]);
              }
            }}
            className="mt-1 w-4 h-4 accent-[#0F4C5C]"
          />
          <span>
            <span className="block text-sm font-bold text-[#0F172A]">
              پروژه خصوصی
            </span>
            <span className="block text-xs text-[#64748B] leading-6">
              فقط فریلنسر انتخاب‌شده این پروژه را می‌بیند و دعوت‌نامه دریافت
              می‌کند؛ پروژه خصوصی در لیست عمومی پروژه‌ها نمایش داده نمی‌شود.
            </span>
          </span>
        </label>

        {isPrivate && (
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">
              فریلنسر دعوت‌شده (جست‌وجو با نام یا موبایل)
            </label>
            {selectedFreelancer ? (
              <div className="flex items-center justify-between gap-2 p-3 rounded-[10px] border border-[#0F4C5C] bg-white">
                <span className="text-sm font-bold text-[#0F172A]">
                  {selectedFreelancer.name}
                  {selectedFreelancer.title ? ` — ${selectedFreelancer.title}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFreelancer(null);
                    setFreelancerQuery("");
                  }}
                  className="text-xs font-bold text-[#DC2626]"
                >
                  حذف انتخاب
                </button>
              </div>
            ) : (
              <div className="relative">
                <input
                  type="text"
                  value={freelancerQuery}
                  onChange={(e) => setFreelancerQuery(e.target.value)}
                  placeholder="نام یا موبایل فریلنسر را بنویسید..."
                  className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
                />
                {searching && (
                  <p className="text-xs text-[#64748B] mt-1">در حال جست‌وجو...</p>
                )}
                {freelancerResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-[10px] border border-[#E2E8F0] bg-white shadow-lg overflow-hidden">
                    {freelancerResults.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setSelectedFreelancer(f);
                          setFreelancerQuery(f.name);
                          setFreelancerResults([]);
                        }}
                        className="w-full text-right px-3 py-2.5 hover:bg-[#F8FAFC] text-sm"
                      >
                        <span className="font-bold text-[#0F172A]">{f.name}</span>
                        {f.title ? (
                          <span className="text-[#64748B]"> — {f.title}</span>
                        ) : null}
                        <span className="block text-xs text-[#64748B] tabular-nums">
                          امتیاز {f.ratingAvg?.toLocaleString("fa-IR") ?? "۰"} —{" "}
                          {f.completedProjects?.toLocaleString("fa-IR") ?? "۰"} پروژه
                          موفق
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {freelancerQuery.trim().length >= 2 &&
                  !searching &&
                  freelancerResults.length === 0 && (
                    <p className="text-xs text-[#64748B] mt-1">
                      فریلنسری با این مشخصات پیدا نشد.
                    </p>
                  )}
              </div>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white font-bold text-sm hover:opacity-95 disabled:opacity-50"
      >
        {loading ? "در حال ثبت..." : "انتشار پروژه — بدون درصد"}
      </button>
    </form>
  );
}

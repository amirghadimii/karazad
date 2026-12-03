"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CategoryOption {
  id: string;
  name: string;
}

export default function NewProjectForm({
  categories,
}: {
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "cat-dev");
  const [description, setDescription] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [deadline, setDeadline] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

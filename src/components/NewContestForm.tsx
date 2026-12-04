"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CategoryOption {
  id: string;
  name: string;
}

// Phase 5 — create a contest (title, category, description, prize,
// deadline), mirroring the fields the contest list/detail pages display.
// The prize is an agreed amount settled outside the platform.
export default function NewContestForm({
  categories,
}: {
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(
    categories[0]?.id || "cat-design"
  );
  const [description, setDescription] = useState("");
  const [prizeAmount, setPrizeAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("عنوان مسابقه الزامی است.");
      return;
    }
    const prizeNum = Number(prizeAmount);
    if (!prizeNum || prizeNum <= 0) {
      setError("مبلغ جایزه توافقی باید بزرگ‌تر از صفر باشد.");
      return;
    }
    if (deadline && new Date(deadline).getTime() <= Date.now()) {
      setError("مهلت مسابقه باید در آینده باشد.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/contests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          categoryId,
          description: description.trim(),
          prizeAmount: prizeNum,
          deadline: deadline ? new Date(deadline).toISOString() : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "خطا در ثبت مسابقه");
        return;
      }
      router.push(`/contests/${data.id}`);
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
          عنوان مسابقه
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثلاً مسابقه طراحی لوگوی فروشگاه اینترنتی"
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
            مهلت ارسال طرح (تاریخ آینده)
          </label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          مبلغ جایزه توافقی (تومان)
        </label>
        <input
          type="number"
          required
          min={1}
          value={prizeAmount}
          onChange={(e) => setPrizeAmount(e.target.value)}
          placeholder="مثلاً ۵۰۰۰۰۰۰"
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
        <p className="text-[11px] text-[#64748B]">
          جایزه توافقی است و خارج از سامانه، مستقیم به برنده پرداخت می‌شود.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          توضیحات مسابقه
        </label>
        <textarea
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="موضوع مسابقه، شرایط ارسال طرح و انتظارات خود را بنویسید..."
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
        {loading ? "در حال ثبت..." : "ثبت مسابقه"}
      </button>
    </form>
  );
}

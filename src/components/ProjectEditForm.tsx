"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Phase 5 — the project owner edits title / description and opens or
// closes the project, calling the existing PATCH /api/projects/[id].
export default function ProjectEditForm({
  projectId,
  initialTitle,
  initialDescription,
  initialStatus,
}: {
  projectId: string;
  initialTitle: string;
  initialDescription: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [status, setStatus] = useState(
    initialStatus === "closed" ? "closed" : "open"
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (title.trim().length < 10) {
      setError("عنوان پروژه باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          status,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ویرایش پروژه");
        return;
      }
      router.push(`/projects/${projectId}`);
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
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          وضعیت پروژه
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#0F4C5C]"
        >
          <option value="open">باز — دریافت پیشنهاد</option>
          <option value="closed">بسته — عدم دریافت پیشنهاد</option>
        </select>
        <p className="text-[11px] text-[#64748B]">
          بستن پروژه، دریافت پیشنهاد جدید را متوقف می‌کند.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          توضیحات پروژه
        </label>
        <textarea
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
        {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </button>
    </form>
  );
}

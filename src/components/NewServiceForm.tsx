"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CategoryOption {
  id: string;
  name: string;
}

// Phase 5 — freelancers define a fixed-price service (title, category,
// description, price, delivery time), mirroring the fields the service
// list/detail pages display. Price must be > 0.
export default function NewServiceForm({
  categories,
}: {
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "cat-dev");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (title.trim().length < 5) {
      setError("عنوان خدمت باید حداقل ۵ کاراکتر باشد.");
      return;
    }
    if (!description.trim()) {
      setError("توضیحات خدمت الزامی است.");
      return;
    }
    const priceNum = Number(price);
    if (!priceNum || priceNum <= 0) {
      setError("قیمت خدمت باید بزرگ‌تر از صفر باشد.");
      return;
    }
    const daysNum = Number(deliveryDays);
    if (!daysNum || daysNum < 1) {
      setError("زمان تحویل باید حداقل ۱ روز باشد.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          categoryId,
          description: description.trim(),
          price: priceNum,
          deliveryDays: daysNum,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "خطا در ثبت خدمت");
        return;
      }
      router.push(`/services/${data.id}`);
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
          عنوان خدمت (حداقل ۵ کاراکتر)
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثلاً طراحی لوگو حرفه‌ای با دو بازبینی"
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
            زمان تحویل (روز)
          </label>
          <input
            type="number"
            required
            min={1}
            value={deliveryDays}
            onChange={(e) => setDeliveryDays(e.target.value)}
            placeholder="مثلاً ۳"
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          قیمت خدمت (تومان)
        </label>
        <input
          type="number"
          required
          min={1}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="مثلاً ۲۰۰۰۰۰۰"
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
        <p className="text-[11px] text-[#64748B]">
          قیمت توافقی است و تسویه خارج از سامانه و مستقیم بین طرفین انجام
          می‌شود.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          توضیحات خدمت
        </label>
        <textarea
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="خدمت شامل چه چیزی می‌شود، چه خروجی تحویل داده می‌شود..."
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
        {loading ? "در حال ثبت..." : "ثبت خدمت"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ServiceOrderButton({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleOrder() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/services/${serviceId}/order`, {
        method: "POST",
      });
      const data = (await res.json()) as { projectId?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "لطفاً ابتدا وارد حساب خود شوید.");
        return;
      }
      router.push(`/workspace/${data.projectId}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleOrder}
        disabled={loading}
        className="h-11 px-6 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold hover:opacity-95 disabled:opacity-50"
      >
        {loading ? "در حال ایجاد میزکار..." : "سفارش مستقیم و ورود به میزکار"}
      </button>
      {error && <div className="text-xs text-[#DC2626]">{error}</div>}
    </div>
  );
}

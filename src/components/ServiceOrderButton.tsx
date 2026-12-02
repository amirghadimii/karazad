"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ServiceOrderButton({
  serviceId,
  isLoggedIn,
}: {
  serviceId: string;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isLoggedIn) {
    return (
      <div className="space-y-2">
        <Link
          href="/auth/login"
          className="h-11 px-6 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold inline-flex items-center justify-center hover:opacity-95"
        >
          ورود به حساب برای سفارش خدمت
        </Link>
        <p className="text-xs text-[#64748B]">
          برای ثبت سفارش مستقیم و ورود به میزکار، ابتدا وارد حساب خود شوید.
        </p>
      </div>
    );
  }

  async function handleOrder() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/services/${serviceId}/order`, {
        method: "POST",
      });
      const data = (await res.json()) as { projectId?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ثبت سفارش");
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

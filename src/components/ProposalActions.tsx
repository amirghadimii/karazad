"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProposalActions({
  proposalId,
  status,
}: {
  proposalId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (status !== "pending") {
    return (
      <span className="text-xs font-bold text-[#64748B]">
        {status === "accepted" ? "پذیرفته‌شده" : "ردشده"}
      </span>
    );
  }

  async function handleAction(action: "accept" | "reject") {
    setLoading(true);
    try {
      await fetch(`/api/proposals/${proposalId}/${action}`, { method: "POST" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        disabled={loading}
        onClick={() => handleAction("accept")}
        className="h-10 px-4 rounded-[8px] bg-[#0F4C5C] text-white text-xs font-bold disabled:opacity-50"
      >
        قبول پیشنهاد
      </button>
      <button
        disabled={loading}
        onClick={() => handleAction("reject")}
        className="h-10 px-4 rounded-[8px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-bold disabled:opacity-50"
      >
        رد
      </button>
    </div>
  );
}

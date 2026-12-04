"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار پاسخ",
  accepted: "پذیرفته‌شده",
  rejected: "ردشده",
  withdrawn: "پس‌گرفته‌شده",
};

// Phase 5 — the freelancer's own proposal: edit (amount / duration /
// message) or withdraw, only while the project is open and the proposal
// is pending. Withdrawing asks for confirmation and never deletes the row.
export default function ProposalOwnerActions({
  proposalId,
  amount,
  durationDays,
  message,
  status,
  projectStatus,
}: {
  proposalId: string;
  amount: number;
  durationDays: number;
  message: string;
  status: string;
  projectStatus: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirmingWithdraw, setConfirmingWithdraw] = useState(false);
  const [editAmount, setEditAmount] = useState(String(amount));
  const [editDuration, setEditDuration] = useState(String(durationDays));
  const [editMessage, setEditMessage] = useState(message);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const editable = status === "pending" && projectStatus === "open";

  if (!editable) {
    return (
      <span className="text-xs font-bold text-[#64748B] shrink-0">
        {STATUS_LABELS[status] || status}
        {status === "pending" && projectStatus !== "open"
          ? " — پروژه بسته شده است"
          : ""}
      </span>
    );
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const nextAmount = Number(editAmount);
    const nextDuration = Number(editDuration);
    if (!nextAmount || nextAmount <= 0) {
      setError("مبلغ توافقی باید بزرگ‌تر از صفر باشد.");
      return;
    }
    if (!nextDuration || nextDuration <= 0) {
      setError("مدت تحویل باید بزرگ‌تر از صفر باشد.");
      return;
    }
    if (!editMessage.trim()) {
      setError("متن پیشنهاد نمی‌تواند خالی باشد.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/proposals/${proposalId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: nextAmount,
          durationDays: nextDuration,
          message: editMessage.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ویرایش پیشنهاد");
        return;
      }
      setEditing(false);
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  async function handleWithdraw() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/proposals/${proposalId}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در پس‌گرفتن پیشنهاد");
        return;
      }
      setConfirmingWithdraw(false);
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSaveEdit}
        className="w-full space-y-2.5 p-3 rounded-[10px] border border-[#0F4C5C]/30 bg-white"
      >
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="block text-[11px] font-bold text-[#0F172A]">
              مبلغ توافقی (تومان)
            </span>
            <input
              type="number"
              min={1}
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              className="w-full h-10 px-2 rounded-[8px] border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#0F4C5C]"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-bold text-[#0F172A]">
              مدت تحویل (روز)
            </span>
            <input
              type="number"
              min={1}
              value={editDuration}
              onChange={(e) => setEditDuration(e.target.value)}
              className="w-full h-10 px-2 rounded-[8px] border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#0F4C5C]"
            />
          </label>
        </div>
        <label className="space-y-1 block">
          <span className="block text-[11px] font-bold text-[#0F172A]">
            متن پیشنهاد
          </span>
          <textarea
            rows={3}
            value={editMessage}
            onChange={(e) => setEditMessage(e.target.value)}
            className="w-full p-2 rounded-[8px] border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#0F4C5C]"
          />
        </label>
        {error && <p className="text-[11px] font-medium text-[#DC2626]">{error}</p>}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-4 rounded-[8px] bg-[#0F4C5C] text-white text-xs font-bold disabled:opacity-50"
          >
            {loading ? "در حال ذخیره..." : "ذخیره ویرایش"}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setEditing(false);
              setError("");
              setEditAmount(String(amount));
              setEditDuration(String(durationDays));
              setEditMessage(message);
            }}
            className="h-10 px-4 rounded-[8px] border border-[#E2E8F0] text-xs font-bold"
          >
            انصراف
          </button>
        </div>
      </form>
    );
  }

  if (confirmingWithdraw) {
    return (
      <div className="w-full space-y-2.5 p-3 rounded-[10px] border border-[#DC2626]/30 bg-[#DC2626]/5">
        <p className="text-xs font-medium text-[#0F172A]">
          پیشنهاد شما پس گرفته می‌شود و دیگر قابل بازگشت نیست. مطمئن هستید؟
        </p>
        {error && <p className="text-[11px] font-medium text-[#DC2626]">{error}</p>}
        <div className="flex gap-2">
          <button
            disabled={loading}
            onClick={handleWithdraw}
            className="h-10 px-4 rounded-[8px] bg-[#DC2626] text-white text-xs font-bold disabled:opacity-50"
          >
            {loading ? "در حال پس‌گرفتن..." : "بله، پس بگیر"}
          </button>
          <button
            disabled={loading}
            onClick={() => setConfirmingWithdraw(false)}
            className="h-10 px-4 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-bold"
          >
            انصراف
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        onClick={() => setEditing(true)}
        className="h-10 px-3.5 rounded-[8px] border border-[#0F4C5C] text-[#0F4C5C] text-xs font-bold hover:bg-[#0F4C5C]/5"
      >
        ویرایش پیشنهاد
      </button>
      <button
        onClick={() => setConfirmingWithdraw(true)}
        className="h-10 px-3.5 rounded-[8px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-bold hover:bg-[#DC2626]/15"
      >
        پس‌گرفتن
      </button>
    </div>
  );
}

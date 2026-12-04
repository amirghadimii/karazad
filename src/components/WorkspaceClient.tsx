"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, PackageCheck, RotateCcw, CheckCircle2, MessageSquare } from "lucide-react";
import ReviewForm, { type ExistingReview } from "./ReviewForm";
import DisputeForm from "./DisputeForm";

interface Msg {
  id: string;
  senderId: string;
  body: string;
  attachmentUrl: string | null;
  createdAt: string;
}

interface Deliv {
  id: string;
  note: string;
  fileUrl: string | null;
  status: string;
  createdAt: string;
}

export default function WorkspaceClient({
  projectId,
  projectStatus,
  revisionCount,
  currentUserId,
  isEmployer,
  isFreelancer,
  counterpartyId,
  counterpartyName,
  counterpartyRoleLabel,
  existingReview,
  initialMessages,
  initialDeliveries,
}: {
  projectId: string;
  projectStatus: string;
  revisionCount: number;
  currentUserId: string;
  isEmployer: boolean;
  isFreelancer: boolean;
  counterpartyId: string | null;
  counterpartyName: string | null;
  counterpartyRoleLabel: string;
  existingReview: ExistingReview | null;
  initialMessages: Msg[];
  initialDeliveries: Deliv[];
}) {
  const router = useRouter();
  const [msgText, setMsgText] = useState("");
  const [msgFile, setMsgFile] = useState("");
  const [delivNote, setDelivNote] = useState("");
  const [delivFile, setDelivFile] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  const isLocked = projectStatus === "disputed" || projectStatus === "completed";

  // Phase 5 — a dispute can be filed while the work is under way (after an
  // agreement exists): in progress, pending review, or revision requested.
  // The disputes API itself enforces the same party + no-open-dispute
  // rules; the form is only offered in these states.
  const canFileDispute =
    (isEmployer || isFreelancer) &&
    ["in_progress", "pending_review", "revision_requested"].includes(
      projectStatus
    );

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!msgText.trim()) return;
    setLoading(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/projects/${projectId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: msgText, attachmentUrl: msgFile || undefined }),
      });
      if (res.ok) {
        setMsgText("");
        setMsgFile("");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function submitDelivery(e: React.FormEvent) {
    e.preventDefault();
    if (!delivNote.trim()) return;
    setLoading(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/projects/${projectId}/deliveries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: delivNote, fileUrl: delivFile || undefined }),
      });
      if (res.ok) {
        setDelivNote("");
        setDelivFile("");
        setFeedback("تحویل کار با موفقیت ثبت شد.");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function reviewDelivery(
    deliveryId: string,
    action: "approve" | "request_revision"
  ) {
    setLoading(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/projects/${projectId}/deliveries/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryId, action }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(data.error || "خطا در بررسی تحویل");
        return;
      }
      setFeedback(
        action === "approve"
          ? "تحویل تایید شد و پروژه تکمیل شد."
          : "درخواست اصلاح ثبت شد."
      );
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
        <h2 className="font-bold text-base text-[var(--ink)]">گفتگو و فایل‌ها</h2>
        <div className="space-y-3 max-h-80 overflow-y-auto p-3 bg-[var(--surface-muted)] rounded-[12px]">
          {initialMessages.length === 0 ? (
            <div className="text-center py-6 space-y-2">
              <MessageSquare className="w-6 h-6 text-[var(--muted)] mx-auto" />
              <p className="text-xs text-[var(--muted)]">
                هنوز پیامی ارسال نشده است. اولین پیام را بنویسید.
              </p>
            </div>
          ) : (
            initialMessages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-[12px] text-xs space-y-1 ${
                  m.senderId === currentUserId
                    ? "bg-[var(--brand)] text-white me-6"
                    : "bg-[var(--surface)] border border-[var(--border)] text-[var(--ink)] ms-6"
                }`}
              >
                <p>{m.body}</p>
                {m.attachmentUrl && (
                  <div className="opacity-80 underline" dir="ltr">
                    {m.attachmentUrl}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {!isLocked ? (
          <form onSubmit={sendMessage} className="space-y-2.5">
            <input
              type="text"
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder="پیام خود را بنویسید..."
              className="w-full h-11 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={msgFile}
                onChange={(e) => setMsgFile(e.target.value)}
                placeholder="لینک فایل ضمیمه (اختیاری)"
                className="flex-1 min-w-0 h-10 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-xs focus:outline-none focus:border-[var(--brand)]"
              />
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-4 rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                ارسال
              </button>
            </div>
          </form>
        ) : (
          <div className="p-3 rounded-[8px] bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--muted)]">
            ارسال پیام جدید به‌دلیل وضعیت «{projectStatus === "disputed" ? "مورد اختلاف" : "تکمیل‌شده"}» قفل شده است.
          </div>
        )}
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-[var(--ink)] tabular-nums">
            تحویل‌ها و اصلاح ({revisionCount.toLocaleString("fa-IR")} از ۳ دور اصلاح)
          </h2>
        </div>

        {feedback && (
          <div className="p-3 rounded-[8px] bg-[var(--brand)]/10 text-[var(--brand)] text-xs font-medium">
            {feedback}
          </div>
        )}

        <div className="space-y-3">
          {initialDeliveries.length === 0 ? (
            <div className="p-6 rounded-[12px] bg-[var(--surface-muted)] text-center space-y-2">
              <PackageCheck className="w-6 h-6 text-[var(--muted)] mx-auto" />
              <p className="text-xs text-[var(--muted)]">هنوز تحویلی ثبت نشده است.</p>
            </div>
          ) : (
            initialDeliveries.map((d, idx) => (
              <div
                key={d.id}
                className="p-4 rounded-[12px] border border-[var(--border)] bg-[var(--paper)] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--brand)] inline-flex items-center gap-1">
                    <PackageCheck className="w-4 h-4" />
                    تحویل شماره {(idx + 1).toLocaleString("fa-IR")}
                  </span>
                  <span className="text-[var(--muted)]">
                    {d.status === "approved"
                      ? "تاییدشده"
                      : d.status === "revision_requested"
                      ? "نیازمند اصلاح"
                      : "ارسال‌شده"}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink)]">{d.note}</p>
                {d.fileUrl && (
                  <div className="text-xs text-[var(--accent-interactive)]" dir="ltr">
                    {d.fileUrl}
                  </div>
                )}

                {isEmployer && d.status === "submitted" && !isLocked && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      disabled={loading}
                      onClick={() => reviewDelivery(d.id, "approve")}
                      className="h-10 px-3 rounded-[8px] bg-[var(--success)] text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      تایید تحویل
                    </button>
                    <button
                      disabled={loading || revisionCount >= 3}
                      onClick={() => reviewDelivery(d.id, "request_revision")}
                      className="h-10 px-3 rounded-[8px] bg-[var(--amber)] text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      درخواست اصلاح
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {isFreelancer && !isLocked && (
          <form onSubmit={submitDelivery} className="space-y-2.5 pt-3 border-t border-[var(--border)]">
            <textarea
              rows={3}
              value={delivNote}
              onChange={(e) => setDelivNote(e.target.value)}
              placeholder="توضیحات تحویل کار..."
              className="w-full p-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={delivFile}
                onChange={(e) => setDelivFile(e.target.value)}
                placeholder="لینک فایل تحویلی (اختیاری)"
                className="flex-1 h-10 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-xs focus:outline-none focus:border-[var(--brand)]"
              />
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-4 rounded-[8px] bg-[var(--accent-interactive)] text-white text-xs font-bold"
              >
                ثبت تحویل
              </button>
            </div>
          </form>
        )}
      </section>
    </div>

      {projectStatus === "completed" &&
        (isEmployer || isFreelancer) &&
        counterpartyId &&
        counterpartyName && (
          <ReviewForm
            projectId={projectId}
            counterpartyId={counterpartyId}
            counterpartyName={counterpartyName}
            counterpartyRoleLabel={counterpartyRoleLabel}
            existingReview={existingReview}
          />
        )}

      {/* Phase 5 — dispute filing (visible to a party while the work is
          under way) and the locked state once a dispute is open. */}
      {projectStatus === "disputed" && (
        <section className="bg-[var(--surface)] border border-[#DC2626]/30 rounded-[16px] p-6 space-y-2 shadow-editorial">
          <h2 className="font-bold text-base text-[#DC2626]">
            اختلاف ثبت شده است
          </h2>
          <p className="text-xs text-[var(--muted)] leading-6">
            برای این پروژه یک اختلاف باز ثبت شده است؛ پروژه قفل است و تا بررسی
            مدیر، پیام و تحویل جدید ثبت نمی‌شود. مدیر سامانه پس از بررسی
            پیام‌ها و تحویل‌ها، رای خود را اعلام می‌کند.
          </p>
        </section>
      )}
      {canFileDispute && <DisputeForm projectId={projectId} />}
    </>
  );
}

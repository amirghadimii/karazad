"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, PackageCheck, RotateCcw, CheckCircle2 } from "lucide-react";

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
  initialMessages,
  initialDeliveries,
}: {
  projectId: string;
  projectStatus: string;
  revisionCount: number;
  currentUserId: string;
  isEmployer: boolean;
  isFreelancer: boolean;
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
        <h2 className="font-bold text-base text-[#0F172A]">گفتگو و فایل‌ها</h2>
        <div className="space-y-3 max-h-80 overflow-y-auto p-2 bg-[#F8FAFC] rounded-[10px]">
          {initialMessages.length === 0 ? (
            <p className="text-xs text-[#64748B] text-center py-4">
              هنوز پیامی ارسال نشده است.
            </p>
          ) : (
            initialMessages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-[10px] text-xs space-y-1 ${
                  m.senderId === currentUserId
                    ? "bg-[#0F4C5C] text-white mr-6"
                    : "bg-white border border-[#E2E8F0] text-[#0F172A] ml-6"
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

        {!isLocked && (
          <form onSubmit={sendMessage} className="space-y-2">
            <input
              type="text"
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder="پیام خود را بنویسید..."
              className="w-full h-10 px-3 rounded-[10px] border border-[#E2E8F0] text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={msgFile}
                onChange={(e) => setMsgFile(e.target.value)}
                placeholder="لینک فایل ضمیمه (اختیاری)"
                className="flex-1 h-10 px-3 rounded-[10px] border border-[#E2E8F0] text-xs"
              />
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-4 rounded-[10px] bg-[#0F4C5C] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                ارسال
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-[#0F172A]">
            تحویل‌ها و اصلاح ({revisionCount.toLocaleString("fa-IR")} از ۳ دور اصلاح)
          </h2>
        </div>

        {feedback && (
          <div className="p-3 rounded-[10px] bg-[#0F4C5C]/10 text-[#0F4C5C] text-xs font-medium">
            {feedback}
          </div>
        )}

        <div className="space-y-3">
          {initialDeliveries.length === 0 ? (
            <p className="text-xs text-[#64748B]">هنوز تحویلی ثبت نشده است.</p>
          ) : (
            initialDeliveries.map((d, idx) => (
              <div
                key={d.id}
                className="p-4 rounded-[10px] border border-[#E2E8F0] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0F4C5C] inline-flex items-center gap-1">
                    <PackageCheck className="w-4 h-4" />
                    تحویل شماره {(idx + 1).toLocaleString("fa-IR")}
                  </span>
                  <span className="text-[#64748B]">
                    {d.status === "approved"
                      ? "تاییدشده"
                      : d.status === "revision_requested"
                      ? "نیازمند اصلاح"
                      : "ارسال‌شده"}
                  </span>
                </div>
                <p className="text-xs text-[#0F172A]">{d.note}</p>
                {d.fileUrl && (
                  <div className="text-xs text-[#14B8A6]" dir="ltr">
                    {d.fileUrl}
                  </div>
                )}

                {isEmployer && d.status === "submitted" && !isLocked && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      disabled={loading}
                      onClick={() => reviewDelivery(d.id, "approve")}
                      className="h-8 px-3 rounded-[8px] bg-[#16A34A] text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      تایید تحویل
                    </button>
                    <button
                      disabled={loading || revisionCount >= 3}
                      onClick={() => reviewDelivery(d.id, "request_revision")}
                      className="h-8 px-3 rounded-[8px] bg-[#F59E0B] text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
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
          <form onSubmit={submitDelivery} className="space-y-2 pt-3 border-t border-[#E2E8F0]">
            <textarea
              rows={3}
              value={delivNote}
              onChange={(e) => setDelivNote(e.target.value)}
              placeholder="توضیحات تحویل کار..."
              className="w-full p-3 rounded-[10px] border border-[#E2E8F0] text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={delivFile}
                onChange={(e) => setDelivFile(e.target.value)}
                placeholder="لینک فایل تحویلی (اختیاری)"
                className="flex-1 h-10 px-3 rounded-[10px] border border-[#E2E8F0] text-xs"
              />
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-4 rounded-[10px] bg-[#14B8A6] text-white text-xs font-bold"
              >
                ثبت تحویل
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

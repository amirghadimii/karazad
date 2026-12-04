"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2 } from "lucide-react";

interface Submission {
  id: string;
  title: string;
  description: string;
  fileUrl: string | null;
}

export default function ContestClient({
  contestId,
  status,
  winnerSubmissionId,
  isEmployer,
  submissions,
}: {
  contestId: string;
  status: string;
  winnerSubmissionId: string | null;
  isEmployer: boolean;
  submissions: Submission[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitEntry(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/contests/${contestId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, fileUrl }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(data.error || "خطا در ثبت اثر");
        return;
      }
      setTitle("");
      setDescription("");
      setFileUrl("");
      setFeedback("اثر شما با موفقیت ثبت شد.");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function selectWinner(submissionId: string) {
    setLoading(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/contests/${contestId}/winner`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId }),
      });
      if (res.ok) {
        setFeedback("برنده مسابقه انتخاب شد و مسابقه بسته شد.");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="p-3 rounded-[10px] bg-[#0F4C5C]/10 text-[#0F4C5C] text-xs font-medium">
          {feedback}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="font-bold text-lg text-[#0F172A]">
          آثار ارسال‌شده ({submissions.length.toLocaleString("fa-IR")})
        </h2>
        {submissions.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-sm text-[#64748B]">
            هنوز اثری ارسال نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {submissions.map((s) => {
              const isWinner = winnerSubmissionId === s.id;
              return (
                <div
                  key={s.id}
                  className={`bg-white border rounded-[12px] p-5 space-y-2 ${
                    isWinner ? "border-[#F59E0B] bg-[#F59E0B]/5" : "border-[#E2E8F0]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-[#0F172A]">{s.title}</h3>
                    {isWinner && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F59E0B]/20 text-[#B45309] text-xs font-bold">
                        <Award className="w-3.5 h-3.5" />
                        برنده
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B]">{s.description}</p>
                  {s.fileUrl && (
                    <div className="text-xs text-[#14B8A6]" dir="ltr">
                      {s.fileUrl}
                    </div>
                  )}
                  {isEmployer && status === "open" && (
                    <button
                      disabled={loading}
                      onClick={() => selectWinner(s.id)}
                      className="h-10 px-3 rounded-[8px] bg-[#0F4C5C] text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      انتخاب به‌عنوان برنده
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {status === "open" && (
        <form
          onSubmit={submitEntry}
          className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 space-y-4"
        >
          <h2 className="font-bold text-base text-[#0F172A]">ارسال اثر جدید</h2>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان طرح یا اثر"
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm"
          />
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="توضیحات اثر..."
            className="w-full p-3 rounded-[10px] border border-[#E2E8F0] text-sm"
          />
          <input
            type="text"
            dir="ltr"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="لینک فایل طرح (اختیاری)"
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-11 px-6 rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold"
          >
            ثبت اثر
          </button>
        </form>
      )}
    </div>
  );
}

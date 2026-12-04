"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, CheckCircle2, LogIn } from "lucide-react";

export interface ExistingReview {
  rating: number;
  comment: string;
}

const RATING_LABELS = ["", "خیلی بد", "بد", "متوسط", "خوب", "عالی"];

const COMMENT_MAX = 1000;

function Stars({
  value,
  onSelect,
  disabled,
}: {
  value: number;
  onSelect?: (value: number) => void;
  disabled?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="flex items-center gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          aria-label={`${n.toLocaleString("fa-IR")} ستاره`}
          onClick={() => onSelect?.(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 focus:outline-none disabled:cursor-default"
        >
          <Star
            className={`w-10 h-10 transition-colors ${
              n <= active
                ? "text-[var(--amber)] fill-[var(--amber)]"
                : "text-[var(--border)] fill-[var(--surface-muted)]"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function ReviewForm({
  projectId,
  counterpartyId,
  counterpartyName,
  counterpartyRoleLabel,
  existingReview,
}: {
  projectId: string;
  counterpartyId: string;
  counterpartyName: string;
  counterpartyRoleLabel: string;
  existingReview: ExistingReview | null;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [submitted, setSubmitted] = useState<ExistingReview | null>(existingReview);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("لطفاً یک امتیاز از ۱ تا ۵ انتخاب کنید.");
      return;
    }
    if (comment.length > COMMENT_MAX) {
      setError(`نظر حداکثر ${COMMENT_MAX.toLocaleString("fa-IR")} حرف می‌تواند باشد.`);
      return;
    }
    setSubmitting(true);
    setError("");
    setNeedsLogin(false);
    try {
      const res = await fetch(`/api/projects/${projectId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // revieweeId is intentionally omitted: the API derives the other
        // party (employer <-> agreed freelancer) from the session, so the
        // same call works in both directions.
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 201) {
        setSubmitted({ rating, comment: comment.trim() });
        return;
      }
      if (res.status === 401) {
        setNeedsLogin(true);
        setError("برای ثبت امتیاز باید وارد حساب کاربری خود شوید.");
        return;
      }
      if (res.status === 409) {
        // Already rated (e.g. from another tab): hide the form and show the
        // already-rated state instead of an error.
        setSubmitted({ rating, comment: comment.trim() });
        return;
      }
      if (res.status === 403) {
        setError("امتیاز فقط بعد از تکمیل پروژه ممکن است.");
        return;
      }
      setError(data.error || "خطا در ثبت امتیاز. لطفاً دوباره تلاش کنید.");
    } catch {
      setError("خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-4 shadow-editorial">
      <div className="space-y-1">
        <h2 className="font-bold text-base text-[var(--ink)]">
          امتیاز و نظر به {counterpartyRoleLabel}
        </h2>
        <p className="text-xs text-[var(--muted)]">
          پروژه تکمیل شد. تجربه همکاری با «{counterpartyName}» را با امتیاز ۱ تا ۵
          و یک نظر کوتاه ثبت کنید.
        </p>
      </div>

      {submitted ? (
        <div className="space-y-3">
          <div className="p-4 rounded-[12px] bg-[var(--brand)]/10 border border-[var(--brand)]/20 space-y-2">
            <p className="text-sm font-bold text-[var(--brand)] inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              امتیاز شما ثبت شد.
            </p>
            <div className="flex items-center gap-2">
              <Stars value={submitted.rating} />
              <span className="text-xs font-bold text-[var(--ink)]">
                {submitted.rating.toLocaleString("fa-IR")} از ۵
                {RATING_LABELS[submitted.rating]
                  ? ` — ${RATING_LABELS[submitted.rating]}`
                  : ""}
              </span>
            </div>
            {submitted.comment && (
              <p className="text-sm text-[var(--ink)]">{submitted.comment}</p>
            )}
          </div>
          <Link
            href={`/freelancers/${counterpartyId}`}
            className="text-xs font-bold text-[var(--accent-interactive)] hover:underline"
          >
            مشاهده نظرات {counterpartyName} در پروفایل
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[var(--ink)]">امتیاز شما</span>
            <div className="flex items-center gap-3">
              <Stars value={rating} onSelect={setRating} disabled={submitting} />
              {rating > 0 && (
                <span className="text-xs text-[var(--muted)]">
                  {rating.toLocaleString("fa-IR")} از ۵ — {RATING_LABELS[rating]}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-comment"
              className="text-xs font-bold text-[var(--ink)]"
            >
              نظر شما <span className="text-[var(--muted)] font-normal">(اختیاری)</span>
            </label>
            <textarea
              id="review-comment"
              rows={4}
              value={comment}
              maxLength={COMMENT_MAX}
              disabled={submitting}
              onChange={(e) => setComment(e.target.value)}
              placeholder="تجربه همکاری خود را بنویسید..."
              className="w-full p-3 rounded-[8px] border border-[var(--border)] bg-[var(--paper)] text-sm focus:outline-none focus:border-[var(--brand)] disabled:opacity-60"
            />
            <p className="text-[11px] text-[var(--muted)] tabular-nums">
              {comment.length.toLocaleString("fa-IR")} از{" "}
              {COMMENT_MAX.toLocaleString("fa-IR")} حرف
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-[8px] bg-red-50 border border-red-200 text-xs font-medium text-red-700 space-y-2">
              <p>{error}</p>
              {needsLogin && (
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-1 font-bold underline"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  ورود به حساب کاربری
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || rating === 0}
            className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold disabled:opacity-50"
          >
            {submitting ? "در حال ثبت..." : "ثبت امتیاز و نظر"}
          </button>
        </form>
      )}
    </section>
  );
}

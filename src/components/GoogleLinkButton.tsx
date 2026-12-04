"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// F6 — "link Google" for a logged-in user, on the dashboard.
// Renders nothing until Google is configured. Shows the link/unlink state
// and the result of a link round-trip (?google=linked / already_linked).
export default function GoogleLinkButton({
  linked,
  configured,
}: {
  linked: boolean;
  configured: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("google");
    if (reason === "linked") setMessage("حساب گوگل شما متصل شد.");
    if (reason === "already_linked")
      setMessage("این حساب گوگل به کاربر دیگری متصل است.");
  }, []);

  async function handleUnlink() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/google/unlink", { method: "POST" });
      if (res.ok) {
        setMessage("اتصال گوگل قطع شد.");
        router.refresh();
      } else {
        setMessage("قطع اتصال ناموفق بود. دوباره تلاش کنید.");
      }
    } catch {
      setMessage("خطا در ارتباط با سرور");
    } finally {
      setBusy(false);
    }
  }

  if (!configured) return null;

  return (
    <div className="flex flex-col gap-1">
      {linked ? (
        <button
          type="button"
          onClick={handleUnlink}
          disabled={busy}
          className="h-10 px-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] inline-flex items-center justify-center hover:bg-[var(--surface-muted)] disabled:opacity-50"
        >
          {busy ? "در حال قطع اتصال..." : "قطع اتصال گوگل"}
        </button>
      ) : (
        <a
          href="/api/auth/google/start?mode=link"
          className="h-10 px-4 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] inline-flex items-center justify-center hover:bg-[var(--surface-muted)]"
        >
          اتصال حساب گوگل
        </a>
      )}
      {message && (
        <p className="text-[11px] text-[#64748B] text-center">{message}</p>
      )}
    </div>
  );
}

import Link from "next/link";
import { Phone } from "lucide-react";

/**
 * Direct-contact card (Phase 1): shows the other party's mobile with a
 * `tel:` link, labelled «تماس مستقیم».
 *
 * Privacy: the number is rendered ONLY when the caller passes a mobile
 * for an allowed view (logged-in viewer on a freelancer profile, or a
 * project party after agreement/acceptance). Guests never receive a
 * number — they see the login prompt instead. List endpoints never
 * return `mobile` at all.
 */
function toTelHref(mobile: string): string {
  const trimmed = mobile.trim();
  if (trimmed.startsWith("+")) return `tel:${trimmed}`;
  if (/^0\d+$/.test(trimmed)) return `tel:+98${trimmed.slice(1)}`;
  return `tel:${trimmed}`;
}

export default function DirectContact({
  name,
  roleLabel,
  mobile,
  isLoggedIn,
}: {
  name: string;
  roleLabel: string;
  mobile: string | null;
  isLoggedIn: boolean;
}) {
  if (!isLoggedIn) {
    return (
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 space-y-3 shadow-editorial">
        <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
          <Phone className="w-4 h-4 text-[var(--brand)]" />
          تماس مستقیم
        </div>
        <p className="text-xs text-[var(--muted)] leading-6">
          برای تماس مستقیم با {name} وارد شوید.
        </p>
        <Link
          href="/auth/login"
          className="h-10 px-4 rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold inline-flex items-center justify-center gap-2 hover:opacity-95"
        >
          <Phone className="w-3.5 h-3.5" />
          ورود برای تماس
        </Link>
      </div>
    );
  }

  if (!mobile) {
    return (
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 space-y-2 shadow-editorial">
        <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
          <Phone className="w-4 h-4 text-[var(--brand)]" />
          تماس مستقیم
        </div>
        <p className="text-xs text-[var(--muted)] leading-6">
          شماره تماس {roleLabel} ثبت نشده است.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 space-y-3 shadow-editorial">
      <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
        <Phone className="w-4 h-4 text-[var(--brand)]" />
        تماس مستقیم
      </div>
      <p className="text-xs text-[var(--muted)] leading-6">
        مستقیم با {name} ({roleLabel}) حرف بزنید — بدون واسطه.
      </p>
      <a
        href={toTelHref(mobile)}
        dir="ltr"
        className="h-11 px-4 rounded-[8px] bg-[var(--brand)] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 tabular-nums"
      >
        <Phone className="w-4 h-4" />
        {mobile.trim()}
      </a>
    </div>
  );
}

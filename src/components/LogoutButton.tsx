"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="h-10 px-4 rounded-[10px] border border-[#E2E8F0] text-xs font-bold text-[#DC2626] inline-flex items-center gap-1.5 hover:bg-[#DC2626]/5"
    >
      <LogOut className="w-4 h-4" />
      خروج
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert, Users, FolderKanban, Scale, Ban, CheckCircle2 } from "lucide-react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isBlocked: number;
  city: string | null;
}

interface AdminProject {
  id: string;
  title: string;
  status: string;
  budgetMin: number;
  budgetMax: number;
}

interface AdminDispute {
  id: string;
  projectId: string;
  reason: string;
  evidence: string | null;
  status: string;
  resolution: string | null;
  adminNote: string | null;
}

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [tab, setTab] = useState<"disputes" | "users" | "projects">("disputes");
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [projectsList, setProjectsList] = useState<AdminProject[]>([]);
  const [disputesList, setDisputesList] = useState<AdminDispute[]>([]);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 403 || res.status === 401) {
        setUnauthorized(true);
        return;
      }
      const data = (await res.json()) as {
        users: AdminUser[];
        projects: AdminProject[];
        disputes: AdminDispute[];
      };
      setUsersList(data.users || []);
      setProjectsList(data.projects || []);
      setDisputesList(data.disputes || []);
      setUnauthorized(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleBlockToggle(user: AdminUser) {
    setFeedback("");
    const res = await fetch(`/api/admin/users/${user.id}/block`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isBlocked: user.isBlocked === 0 }),
    });
    if (res.ok) {
      setFeedback(
        user.isBlocked === 0
          ? `کاربر «${user.name}» مسدود شد.`
          : `مسدودیت «${user.name}» رفع شد.`
      );
      await loadData();
    }
  }

  async function handleResolve(
    disputeId: string,
    resolution: "continue_revision" | "cancel_agreement" | "complete_approved"
  ) {
    setFeedback("");
    const res = await fetch(`/api/admin/disputes/${disputeId}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resolution,
        adminNote: noteById[disputeId] || "",
      }),
    });
    if (res.ok) {
      setFeedback("رای داوری بدون جابه‌جایی پول ثبت شد و طرفین مطلع شدند.");
      await loadData();
    }
  }

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-12 text-sm text-[#64748B]">
        در حال بارگذاری پنل مدیر...
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#DC2626] mx-auto" />
          <h1 className="text-lg font-bold">دسترسی مخصوص مدیر سامانه</h1>
          <p className="text-sm text-[#64748B]">
            برای مشاهده پنل مدیر باید با حساب مدیر وارد شوید.
          </p>
          <Link
            href="/auth/login"
            className="inline-flex h-10 px-5 items-center justify-center rounded-[10px] bg-[#0F4C5C] text-white text-sm font-bold"
          >
            ورود به حساب مدیر
          </Link>
        </div>
      </div>
    );
  }

  const openDisputesCount = disputesList.filter((d) => d.status === "open").length;

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">پنل مدیر کارآزاد</h1>
          <p className="text-sm text-[#64748B]">
            مدیریت کاربران، پروژه‌ها و داوری اختلاف‌ها (بدون جابه‌جایی پول)
          </p>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-[10px] bg-[#16A34A]/10 text-[#16A34A] text-sm font-medium">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex items-center gap-4">
          <Scale className="w-6 h-6 text-[#F59E0B]" />
          <div>
            <div className="text-xs text-[#64748B]">اختلاف‌های باز</div>
            <div className="text-xl font-bold">{openDisputesCount}</div>
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex items-center gap-4">
          <Users className="w-6 h-6 text-[#0F4C5C]" />
          <div>
            <div className="text-xs text-[#64748B]">کل کاربران</div>
            <div className="text-xl font-bold">{usersList.length}</div>
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex items-center gap-4">
          <FolderKanban className="w-6 h-6 text-[#14B8A6]" />
          <div>
            <div className="text-xs text-[#64748B]">کل پروژه‌ها</div>
            <div className="text-xl font-bold">{projectsList.length}</div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-[#E2E8F0]">
        <button
          onClick={() => setTab("disputes")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 ${
            tab === "disputes"
              ? "border-[#0F4C5C] text-[#0F4C5C]"
              : "border-transparent text-[#64748B]"
          }`}
        >
          اختلاف‌ها ({disputesList.length})
        </button>
        <button
          onClick={() => setTab("users")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 ${
            tab === "users"
              ? "border-[#0F4C5C] text-[#0F4C5C]"
              : "border-transparent text-[#64748B]"
          }`}
        >
          کاربران ({usersList.length})
        </button>
        <button
          onClick={() => setTab("projects")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 ${
            tab === "projects"
              ? "border-[#0F4C5C] text-[#0F4C5C]"
              : "border-transparent text-[#64748B]"
          }`}
        >
          پروژه‌ها ({projectsList.length})
        </button>
      </div>

      {tab === "disputes" && (
        <div className="space-y-4">
          {disputesList.map((d) => (
            <div
              key={d.id}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-sm">پروژه: {d.projectId}</div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    d.status === "open"
                      ? "bg-[#F59E0B]/15 text-[#B45309]"
                      : "bg-[#16A34A]/15 text-[#16A34A]"
                  }`}
                >
                  {d.status === "open" ? "باز" : "حل‌شده"}
                </span>
              </div>
              <p className="text-sm text-[#0F172A]">دلیل: {d.reason}</p>
              {d.evidence && (
                <p className="text-xs text-[#64748B]">مدرک: {d.evidence}</p>
              )}

              {d.status === "open" ? (
                <div className="pt-2 space-y-3 border-t border-[#E2E8F0]">
                  <input
                    type="text"
                    placeholder="توضیح رای داوری (اختیاری)..."
                    value={noteById[d.id] || ""}
                    onChange={(e) =>
                      setNoteById((prev) => ({ ...prev, [d.id]: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-[10px] border border-[#E2E8F0] text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleResolve(d.id, "continue_revision")}
                      className="h-9 px-3 rounded-[10px] bg-[#0F4C5C] text-white text-xs font-bold"
                    >
                      ادامه با اصلاح
                    </button>
                    <button
                      onClick={() => handleResolve(d.id, "complete_approved")}
                      className="h-9 px-3 rounded-[10px] bg-[#14B8A6] text-white text-xs font-bold"
                    >
                      تکمیل با تایید
                    </button>
                    <button
                      onClick={() => handleResolve(d.id, "cancel_agreement")}
                      className="h-9 px-3 rounded-[10px] bg-[#DC2626] text-white text-xs font-bold"
                    >
                      فسخ توافق
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[#64748B]">
                  رای صادرشده: {d.resolution}
                  {d.adminNote ? ` — ${d.adminNote}` : ""}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
              <tr>
                <th className="p-3 font-medium">نام</th>
                <th className="p-3 font-medium">ایمیل</th>
                <th className="p-3 font-medium">نقش</th>
                <th className="p-3 font-medium">وضعیت</th>
                <th className="p-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {usersList.map((u) => (
                <tr key={u.id}>
                  <td className="p-3 font-medium">{u.name}</td>
                  <td className="p-3 text-[#64748B]" dir="ltr">
                    {u.email}
                  </td>
                  <td className="p-3">{u.role}</td>
                  <td className="p-3">
                    {u.isBlocked === 1 ? (
                      <span className="text-[#DC2626] font-bold text-xs">مسدود</span>
                    ) : (
                      <span className="text-[#16A34A] font-bold text-xs">فعال</span>
                    )}
                  </td>
                  <td className="p-3">
                    {u.role !== "admin" && (
                      <button
                        onClick={() => handleBlockToggle(u)}
                        className={`inline-flex items-center gap-1 h-8 px-3 rounded-[8px] text-xs font-bold ${
                          u.isBlocked === 1
                            ? "bg-[#16A34A]/10 text-[#16A34A]"
                            : "bg-[#DC2626]/10 text-[#DC2626]"
                        }`}
                      >
                        {u.isBlocked === 1 ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            رفع مسدودیت
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5" />
                            مسدود کردن
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "projects" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
              <tr>
                <th className="p-3 font-medium">عنوان</th>
                <th className="p-3 font-medium">وضعیت</th>
                <th className="p-3 font-medium">بودجه توافقی (تومان)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {projectsList.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-medium">{p.title}</td>
                  <td className="p-3">{p.status}</td>
                  <td className="p-3 text-[#64748B]">
                    {p.budgetMin.toLocaleString("fa-IR")} تا{" "}
                    {p.budgetMax.toLocaleString("fa-IR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

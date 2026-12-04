"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Phase 5 — edit the logged-in user's own profile: name, title, bio,
// city, skills and avatar (uploaded through the existing /api/upload,
// stored as an internal /api/uploads/[id] URL).
export default function ProfileEditForm({
  userId,
  initial,
}: {
  userId: string;
  initial: {
    name: string;
    title: string;
    bio: string;
    city: string;
    skills: string[];
    avatar: string | null;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [title, setTitle] = useState(initial.title);
  const [bio, setBio] = useState(initial.bio);
  const [city, setCity] = useState(initial.city);
  const [skillsText, setSkillsText] = useState(initial.skills.join("، "));
  const [avatar, setAvatar] = useState<string | null>(initial.avatar);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAvatarFile(file: File) {
    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
        mimeType?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.error || "خطا در آپلود تصویر");
        return;
      }
      if (!data.mimeType?.startsWith("image/")) {
        setError("فایل آواتار باید تصویر باشد (jpg، png یا webp).");
        return;
      }
      setAvatar(data.url);
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("نام باید حداقل ۲ کاراکتر باشد.");
      return;
    }
    const skills = skillsText
      .split("،")
      .join(",")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          title: title.trim(),
          bio: bio.trim(),
          city: city.trim(),
          skills,
          avatar,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "خطا در ذخیره پروفایل");
        return;
      }
      router.push(`/freelancers/${userId}`);
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 space-y-5 shadow-editorial"
    >
      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-[#0F172A]">تصویر پروفایل</span>
        <div className="flex items-center gap-4">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt="آواتار فعلی"
              className="w-16 h-16 rounded-full object-cover border border-[#E2E8F0]"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-xs text-[#64748B]">
              بدون تصویر
            </div>
          )}
          <div className="space-y-2">
            <label className="h-10 px-4 rounded-[8px] border border-[#E2E8F0] text-xs font-bold inline-flex items-center cursor-pointer hover:bg-[#F8FAFC]">
              {uploading ? "در حال آپلود..." : "انتخاب تصویر جدید"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleAvatarFile(file);
                  e.target.value = "";
                }}
              />
            </label>
            {avatar && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => setAvatar(null)}
                className="block text-xs font-bold text-[#DC2626] hover:underline disabled:opacity-50"
              >
                حذف تصویر
              </button>
            )}
            <p className="text-[11px] text-[#64748B]">
              فقط jpg، png یا webp، حداکثر ۵ مگابایت.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A]">نام</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A]">شهر</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="مثلاً تهران"
            className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          عنوان شغلی
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثلاً طراح ارشد UI/UX"
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          مهارت‌ها (با ویرگول جدا کنید)
        </label>
        <input
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="Figma، UI/UX، Next.js"
          className="w-full h-11 px-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[#0F172A]">
          درباره من
        </label>
        <textarea
          rows={5}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="تجربه، تخصص و نحوه همکاری خود را کوتاه بنویسید..."
          className="w-full p-3 rounded-[10px] border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#0F4C5C]"
        />
      </div>

      {error && (
        <div className="p-3 rounded-[10px] bg-[#DC2626]/10 text-[#DC2626] text-xs font-medium">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || uploading}
        className="h-11 px-6 rounded-[8px] bg-[var(--brand)] text-white font-bold text-sm hover:opacity-95 disabled:opacity-50"
      >
        {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Star, Briefcase } from "lucide-react";

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  price: number;
  deliveryDays: number;
}

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function FreelancerProfileClient({
  bio,
  skills,
  services,
  reviews,
}: {
  bio: string | null;
  skills: string[];
  services: ServiceItem[];
  reviews: ReviewItem[];
}) {
  const [tab, setTab] = useState<"about" | "portfolio" | "reviews" | "skills">("about");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0]">
        <button
          onClick={() => setTab("about")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 ${
            tab === "about"
              ? "border-[#0F4C5C] text-[#0F4C5C]"
              : "border-transparent text-[#64748B]"
          }`}
        >
          درباره
        </button>
        <button
          onClick={() => setTab("portfolio")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 ${
            tab === "portfolio"
              ? "border-[#0F4C5C] text-[#0F4C5C]"
              : "border-transparent text-[#64748B]"
          }`}
        >
          نمونه‌کارها ({services.length.toLocaleString("fa-IR")})
        </button>
        <button
          onClick={() => setTab("reviews")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 ${
            tab === "reviews"
              ? "border-[#0F4C5C] text-[#0F4C5C]"
              : "border-transparent text-[#64748B]"
          }`}
        >
          نظرات ({reviews.length.toLocaleString("fa-IR")})
        </button>
        <button
          onClick={() => setTab("skills")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 ${
            tab === "skills"
              ? "border-[#0F4C5C] text-[#0F4C5C]"
              : "border-transparent text-[#64748B]"
          }`}
        >
          مهارت‌ها ({skills.length.toLocaleString("fa-IR")})
        </button>
      </div>

      {tab === "about" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-sm text-[#64748B] leading-7">
          {bio || "توضیحات تکمیلی توسط فریلنسر ثبت نشده است."}
        </div>
      )}

      {tab === "portfolio" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-sm text-[#64748B]">
              نمونه‌کاری ثبت نشده است.
            </div>
          ) : (
            services.map((srv) => (
              <div
                key={srv.id}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-2"
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#0F172A]">
                  <Briefcase className="w-4 h-4 text-[#0F4C5C]" />
                  {srv.title}
                </div>
                <p className="text-xs text-[#64748B]">{srv.description}</p>
                <div className="text-xs font-bold text-[#14B8A6]">
                  شروع از {srv.price.toLocaleString("fa-IR")} تومان
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 text-sm text-[#64748B]">
              هنوز نظری ثبت نشده است.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 space-y-2"
              >
                <div className="flex items-center gap-1 text-[#F59E0B] text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {rev.rating.toLocaleString("fa-IR")} از ۵
                </div>
                <p className="text-sm text-[#0F172A]">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "skills" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 flex flex-wrap gap-2">
          {skills.map((s, idx) => (
            <span
              key={s}
              className="px-3 py-1.5 rounded-full text-xs bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] inline-flex items-center gap-1.5"
            >
              <span className="font-bold">{s}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0F4C5C]/10 text-[#0F4C5C]">
                {idx < 2 ? "تخصصی" : "پیشرفته"}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

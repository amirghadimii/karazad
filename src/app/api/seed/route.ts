import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { getDb } from "@/db";
import {
  categories,
  users,
  projects,
  agreements,
  disputes,
  contests,
  services,
} from "@/db/schema";

export async function POST() {
  try {
    const db = await getDb();
    const [{ value: userCount }] = await db.select({ value: count() }).from(users);
    if (userCount > 0) {
      return NextResponse.json({ message: "دیتابیس قبلاً سید شده است." });
    }

    const now = new Date().toISOString();
    const futureDate = new Date(Date.now() + 14 * 86400000).toISOString();

    const cats = [
      { id: "cat-web", name: "برنامه‌نویسی وب", slug: "web-development", icon: "Code2", description: "طراحی سایت، فروشگاه اینترنتی و وب‌اپلیکیشن" },
      { id: "cat-mobile", name: "برنامه‌نویسی موبایل", slug: "mobile-development", icon: "Smartphone", description: "ساخت اپلیکیشن اندروید و iOS" },
      { id: "cat-graphic", name: "طراحی گرافیک و لوگو", slug: "graphic-design", icon: "Palette", description: "طراحی لوگو، هویت بصری، بنر و پوستر" },
      { id: "cat-uiux", name: "طراحی UI/UX", slug: "ui-ux-design", icon: "Layout", description: "طراحی رابط کاربری و تجربه کاربری در فیگما" },
      { id: "cat-content", name: "تولید محتوا و ترجمه", slug: "content-translation", icon: "FileText", description: "تولید محتوای سئو، ترجمه تخصصی و ویراستاری" },
      { id: "cat-seo", name: "سئو و دیجیتال مارکتینگ", slug: "seo-marketing", icon: "TrendingUp", description: "بهینه‌سازی موتورهای جست‌وجو و تبلیغات آنلاین" },
      { id: "cat-video", name: "ویدیو و موشن‌گرافیک", slug: "video-motion", icon: "Video", description: "تدوین ویدیو، موشن‌گرافیک و تیزر تبلیغاتی" },
      { id: "cat-data", name: "تایپ و ورود داده", slug: "data-entry", icon: "Database", description: "تایپ، اکسل، ورود اطلاعات و دستیار مجازی" },
    ];
    await db.insert(categories).values(cats);

    const adminHash = await bcrypt.hash("Admin1234!", 10);
    const testHash = await bcrypt.hash("Test1234!", 10);

    await db.insert(users).values([
      {
        id: "user-admin",
        name: "مدیر کارآزاد",
        email: "admin@karazad.ir",
        passwordHash: adminHash,
        role: "admin",
        isBlocked: 0,
        title: "مدیر سامانه",
        city: "تهران",
        skills: "[]",
        ratingAvg: 5,
        ratingCount: 0,
        completedProjects: 0,
        createdAt: now,
      },
      {
        id: "user-employer-1",
        name: "سهراب کریمی",
        email: "employer@karazad.ir",
        passwordHash: testHash,
        role: "employer",
        isBlocked: 0,
        title: "مدیر محصول",
        city: "تهران",
        skills: "[]",
        ratingAvg: 4.8,
        ratingCount: 4,
        completedProjects: 5,
        createdAt: now,
      },
      {
        id: "user-freelancer-1",
        name: "نیلوفر محمدی",
        email: "freelancer@karazad.ir",
        passwordHash: testHash,
        role: "freelancer",
        isBlocked: 0,
        title: "توسعه‌دهنده فرانت‌اند و Next.js",
        bio: "بیش از ۵ سال تجربه در طراحی و پیاده‌سازی وب‌اپلیکیشن‌های فارسی.",
        city: "اصفهان",
        skills: JSON.stringify(["Next.js", "React", "TypeScript", "Tailwind CSS"]),
        ratingAvg: 4.4,
        ratingCount: 5,
        completedProjects: 12,
        createdAt: now,
      },
    ]);

    const sampleFreelancers = Array.from({ length: 14 }, (_, i) => ({
      id: `user-fl-${i + 2}`,
      name: `فریلنسر نمونه ${i + 2}`,
      email: `fl${i + 2}@karazad.ir`,
      passwordHash: testHash,
      role: "freelancer",
      isBlocked: 0,
      title: cats[i % cats.length].name,
      bio: "متخصص با سابقه اجرای پروژه‌های موفق و تحویل به‌موقع.",
      city: ["تهران", "شیراز", "مشهد", "تبریز", "اصفهان"][i % 5],
      skills: JSON.stringify(["مهارت ۱", "مهارت ۲", "مهارت ۳"]),
      ratingAvg: Number((4.2 + (i % 7) * 0.1).toFixed(1)),
      ratingCount: 3 + (i % 6),
      completedProjects: 4 + i,
      createdAt: now,
    }));
    for (let i = 0; i < sampleFreelancers.length; i += 5) {
      await db.insert(users).values(sampleFreelancers.slice(i, i + 5));
    }

    const sampleProjects = Array.from({ length: 20 }, (_, i) => ({
      id: `proj-${i + 1}`,
      employerId: "user-employer-1",
      title: `پروژه نمونه شماره ${i + 1}: ${cats[i % cats.length].name}`,
      slug: `sample-project-${i + 1}`,
      categoryId: cats[i % cats.length].id,
      description: `توضیحات کامل برای پروژه نمونه شماره ${i + 1} در دسته ${cats[i % cats.length].name}. تسویه به‌صورت مستقیم و خارج از سامانه بین طرفین انجام می‌شود.`,
      budgetMin: (i + 2) * 1000000,
      budgetMax: (i + 5) * 1000000,
      budgetType: "fixed",
      deadline: futureDate,
      skills: JSON.stringify(["تخصص مرتبط", "تحویل به‌موقع"]),
      status: i === 0 ? "disputed" : "open",
      revisionCount: 0,
      isPrivate: 0,
      createdAt: now,
    }));
    for (let i = 0; i < sampleProjects.length; i += 5) {
      await db.insert(projects).values(sampleProjects.slice(i, i + 5));
    }

    await db.insert(agreements).values({
      id: "agr-1",
      projectId: "proj-1",
      employerId: "user-employer-1",
      freelancerId: "user-freelancer-1",
      agreedAmount: 4500000,
      status: "active",
      createdAt: now,
    });

    await db.insert(disputes).values({
      id: "disp-1",
      projectId: "proj-1",
      openedById: "user-employer-1",
      reason: "نیاز به بررسی کیفیت تحویل نهایی و تطابق با نیازمندی‌های توافق‌شده",
      evidence: "فایل نسخه اول تحویل شده اما بخش ریسپانسیو موبایل ناقص است.",
      status: "open",
      createdAt: now,
    });

    await db.insert(contests).values(
      Array.from({ length: 4 }, (_, i) => ({
        id: `contest-${i + 1}`,
        employerId: "user-employer-1",
        title: `مسابقه طراحی شماره ${i + 1}`,
        categoryId: "cat-graphic",
        description: "ارسال طرح پیشنهادی؛ جایزه توافقی خارج از سامانه به برنده پرداخت می‌شود.",
        prizeAmount: (i + 3) * 1000000,
        deadline: futureDate,
        status: "open",
        createdAt: now,
      }))
    );

    await db.insert(services).values(
      Array.from({ length: 4 }, (_, i) => ({
        id: `srv-${i + 1}`,
        freelancerId: "user-freelancer-1",
        title: `خدمت آماده شماره ${i + 1}`,
        categoryId: cats[i % cats.length].id,
        description: "سفارش مستقیم بدون نیاز به ارسال پیشنهاد.",
        price: (i + 2) * 1500000,
        deliveryDays: 3 + i,
        createdAt: now,
      }))
    );

    return NextResponse.json({
      message: "داده‌های اولیه با موفقیت ثبت شدند.",
      counts: { categories: 8, users: 17, projects: 20, disputes: 1, contests: 4, services: 4 },
    });
  } catch (err) {
    console.error("Seed error:", err);
    return NextResponse.json({ error: "خطا در سید کردن دیتابیس." }, { status: 500 });
  }
}

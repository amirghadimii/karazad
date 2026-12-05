import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import {
  categories,
  users,
  projects,
  agreements,
  disputes,
  contests,
  services,
} from "@/db/schema";

export async function POST(request: Request) {
  if (process.env.ALLOW_SEED !== "1") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const url = new URL(request.url);
    const force = url.searchParams.get("force") === "1";
    if (force) {
      const user = await getCurrentUser();
      if (!user || user.role !== "admin") {
        return NextResponse.json({ error: "فقط مدیر مجاز است." }, { status: user ? 403 : 401 });
      }
    }
    const db = await getDb();
    const [{ value: userCount }] = await db.select({ value: count() }).from(users);
    if (userCount > 0 && !force) {
      return NextResponse.json({ message: "دیتابیس قبلاً سید شده است." });
    }

    const now = new Date().toISOString();
    const futureDate = new Date(Date.now() + 14 * 86400000).toISOString();

    const realisticFreelancers = [
      { id: "user-fl-2", name: "مریم حسینی", title: "طراح ارشد UI/UX و محصول", city: "تهران", skills: ["Figma", "UI/UX", "Design System", "Prototyping"], ratingAvg: 5.0, ratingCount: 18, completedProjects: 24 },
      { id: "user-fl-3", name: "امیرحسین رضایی", title: "توسعه‌دهنده فول‌استک Next.js و Node", city: "تهران", skills: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"], ratingAvg: 4.9, ratingCount: 15, completedProjects: 19 },
      { id: "user-fl-4", name: "زهرا کاظمی", title: "طراح گرافیک، لوگو و هویت بصری", city: "اصفهان", skills: ["Illustrator", "Photoshop", "Logo Design", "Branding"], ratingAvg: 4.9, ratingCount: 14, completedProjects: 21 },
      { id: "user-fl-5", name: "محمدمهدی شریفی", title: "متخصص سئو و بازاریابی محتوا", city: "مشهد", skills: ["SEO", "Google Analytics", "Content Strategy", "WordPress"], ratingAvg: 4.8, ratingCount: 11, completedProjects: 16 },
      { id: "user-fl-6", name: "سارا احمدی", title: "تولیدکننده محتوای تخصصی و کپی‌رایتر", city: "شیراز", skills: ["کپی‌رایتینگ", "تولید محتوا", "ویراستاری", "سئو محتوا"], ratingAvg: 4.8, ratingCount: 12, completedProjects: 17 },
      { id: "user-fl-7", name: "علی‌اصغر مرادی", title: "توسعه‌دهنده اپلیکیشن موبایل (Flutter)", city: "تبریز", skills: ["Flutter", "Dart", "Firebase", "REST API"], ratingAvg: 4.7, ratingCount: 9, completedProjects: 13 },
      { id: "user-fl-8", name: "فاطمه زارعی", title: "مترجم تخصصی انگلیسی و فارسی", city: "تهران", skills: ["ترجمه تخصصی", "زیرنویس", "ویراستاری", "تایپ"], ratingAvg: 4.7, ratingCount: 10, completedProjects: 15 },
      { id: "user-fl-9", name: "حسین جعفری", title: "تدوینگر ویدیو و موشن‌گرافیست", city: "کرج", skills: ["After Effects", "Premiere Pro", "Motion Graphics"], ratingAvg: 4.6, ratingCount: 8, completedProjects: 11 },
      { id: "user-fl-10", name: "نگین فرهادی", title: "متخصص هوش مصنوعی و اتوماسیون", city: "تهران", skills: ["Python", "LLM", "Prompt Engineering", "LangChain"], ratingAvg: 4.9, ratingCount: 7, completedProjects: 9 },
      { id: "user-fl-11", name: "رضا نوری", title: "مهندس معماری و طراحی سه‌بعدی", city: "اصفهان", skills: ["AutoCAD", "3ds Max", "V-Ray", "Revit"], ratingAvg: 4.6, ratingCount: 6, completedProjects: 10 },
      { id: "user-fl-12", name: "هانیه صادقی", title: "حسابدار و مشاور مالی کسب‌وکار", city: "تهران", skills: ["حسابداری", "اکسل پیشرفته", "مالیات", "بودجه‌بندی"], ratingAvg: 4.7, ratingCount: 8, completedProjects: 12 },
      { id: "user-fl-13", name: "پویا کریمی", title: "گوینده، نریتور و صدابردار", city: "شیراز", skills: ["نریشن", "میکس و مسترینگ", "پادکست", "Adobe Audition"], ratingAvg: 4.5, ratingCount: 5, completedProjects: 8 },
      { id: "user-fl-14", name: "مهدی قاسمی", title: "متخصص وردپرس و ووکامرس", city: "رشت", skills: ["WordPress", "WooCommerce", "Elementor", "PHP"], ratingAvg: 4.6, ratingCount: 9, completedProjects: 14 },
      { id: "user-fl-15", name: "الهام موسوی", title: "ادمین شبکه‌های اجتماعی و کمپین", city: "تهران", skills: ["اینستاگرام", "تولید ریلز", "کمپین تبلیغاتی", "سناریونویسی"], ratingAvg: 4.5, ratingCount: 7, completedProjects: 10 },
    ];

    if (force && userCount > 0) {
      const { eq } = await import("drizzle-orm");
      await Promise.all(
        realisticFreelancers.map((fl) =>
          db
            .update(users)
            .set({
              name: fl.name,
              title: fl.title,
              bio: `${fl.title} با ${fl.completedProjects} پروژه موفق در پروژه‌آزاد.`,
              city: fl.city,
              skills: JSON.stringify(fl.skills),
              ratingAvg: fl.ratingAvg,
              ratingCount: fl.ratingCount,
              completedProjects: fl.completedProjects,
            })
            .where(eq(users.id, fl.id))
        )
      );
      return NextResponse.json({ message: "فریلنسرهای واقعی با موفقیت به‌روزرسانی شدند." });
    }

    const cats = [
      { id: "cat-dev", name: "توسعه نرم‌افزار و آی‌تی", slug: "dev-and-it", icon: "Code2", description: "طراحی سایت، اپلیکیشن موبایل، برنامه‌نویسی وب و پشتیبانی فنی" },
      { id: "cat-content", name: "محتوا و ترجمه", slug: "content-and-translation", icon: "FileText", description: "تولید محتوای سئو، ترجمه تخصصی، تایپ و ویراستاری" },
      { id: "cat-design", name: "طراحی و خلاقیت", slug: "design-and-creativity", icon: "Palette", description: "طراحی لوگو، هویت بصری، UI/UX، گرافیک و موشن‌گرافیک" },
      { id: "cat-marketing", name: "بازاریابی و فروش", slug: "marketing-and-sales", icon: "TrendingUp", description: "سئو، دیجیتال مارکتینگ، تبلیغات آنلاین و مدیریت شبکه‌های اجتماعی" },
      { id: "cat-business", name: "مالی و کسب‌وکار", slug: "business", icon: "Briefcase", description: "حسابداری، مشاوره کسب‌وکار، اکسل و امور اداری" },
      { id: "cat-engineering", name: "مهندسی و معماری", slug: "engineering-and-architecture", icon: "Compass", description: "طراحی سه‌بعدی، اتوکد، نقشه‌کشی و پروژه‌های مهندسی" },
      { id: "cat-audio", name: "صداگذاری و موسیقی", slug: "audio-and-music", icon: "Mic", description: "نریشن، پادکست، میکس و مسترینگ و آهنگسازی" },
      { id: "cat-ai", name: "هوش مصنوعی", slug: "ai-services", icon: "Sparkles", description: "پرامپت‌نویسی، اتوماسیون هوشمند، چت‌بات و مدل‌های یادگیری ماشین" },
    ];
    await db.insert(categories).values(cats);

    const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD;
    const seedTestPassword = process.env.SEED_TEST_PASSWORD;
    if (!seedAdminPassword || !seedTestPassword) {
      return NextResponse.json(
        { error: "SEED_ADMIN_PASSWORD and SEED_TEST_PASSWORD environment variables are required." },
        { status: 500 }
      );
    }

    const adminHash = await bcrypt.hash(seedAdminPassword, 10);
    const testHash = await bcrypt.hash(seedTestPassword, 10);

    await db.insert(users).values([
      {
        id: "user-admin",
        name: "مدیر پروژه‌آزاد",
        email: "admin@projeazad.ir",
        username: "admin",
        mobile: "09120000001",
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
        email: "employer@projeazad.ir",
        username: "employer",
        mobile: "09120000002",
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
        email: "freelancer@projeazad.ir",
        username: "freelancer",
        mobile: "09120000003",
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

    const sampleFreelancers = realisticFreelancers.map((fl, i) => ({
      id: fl.id,
      name: fl.name,
      email: `${fl.id}@projeazad.ir`,
      username: fl.id.replace("user-", ""),
      mobile: `091200000${10 + i}`,
      passwordHash: testHash,
      role: "freelancer",
      isBlocked: 0,
      title: fl.title,
      bio: `${fl.title} با ${fl.completedProjects} پروژه موفق در پروژه‌آزاد.`,
      city: fl.city,
      skills: JSON.stringify(fl.skills),
      ratingAvg: fl.ratingAvg,
      ratingCount: fl.ratingCount,
      completedProjects: fl.completedProjects,
      createdAt: now,
    }));

    if (force && userCount > 0) {
      const { eq } = await import("drizzle-orm");
      for (const fl of sampleFreelancers) {
        await db
          .update(users)
          .set({
            name: fl.name,
            title: fl.title,
            bio: fl.bio,
            city: fl.city,
            skills: fl.skills,
            ratingAvg: fl.ratingAvg,
            ratingCount: fl.ratingCount,
            completedProjects: fl.completedProjects,
          })
          .where(eq(users.id, fl.id));
      }
      return NextResponse.json({ message: "فریلنسرهای واقعی با موفقیت به‌روزرسانی شدند." });
    }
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
        categoryId: "cat-design",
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

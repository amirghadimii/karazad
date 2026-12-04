import type { MetadataRoute } from "next";

// دامنه projeazad.ir هنوز ثبت نشده است؛ تا زمان ثبت و اتصال دامنه،
// آدرس زنده workers.dev مبنای نقشه سایت می‌ماند. بعد از ثبت دامنه، BASE_URL را به https://projeazad.ir عوض کنید.
const BASE_URL = "https://karazad.amir-ghadimiiiii.workers.dev";

const CATEGORY_SLUGS = [
  "dev-and-it",
  "content-and-translation",
  "design-and-creativity",
  "marketing-and-sales",
  "business",
  "engineering-and-architecture",
  "audio-and-music",
  "ai-services",
];

const STATIC_ROUTES = [
  "",
  "/projects",
  "/freelancers",
  "/categories",
  "/services",
  "/contests",
  "/compare/projeazad-vs-ponisha",
  "/ponisha-alternative",
  "/about",
  "/help",
  "/terms",
  "/privacy",
  "/pro",
  "/new-project",
  "/contests/new",
  "/services/new",
  "/profile/edit",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${BASE_URL}${route}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    })),
    ...CATEGORY_SLUGS.map((slug) => ({
      url: `${BASE_URL}/categories/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}

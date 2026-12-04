import type { MetadataRoute } from "next";

// دامنه projeazad.ir هنوز ثبت نشده است؛ تا زمان ثبت و اتصال دامنه،
// آدرس زنده workers.dev مبنای robots می‌ماند. بعد از ثبت دامنه، BASE_URL را به https://projeazad.ir عوض کنید.
const BASE_URL = "https://karazad.amir-ghadimiiiii.workers.dev";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/dashboard", "/messages", "/workspace", "/auth"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}

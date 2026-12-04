import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "جایگزین پونیشا | پروژه‌آزاد — فریلنسری بدون درصد معامله",
  description:
    "دنبال جایگزین پونیشا هستید؟ پروژه‌آزاد از هیچ پروژهای درصد نمیگیرد: ثبتنام فقط با موبایل، تماس مستقیم با کارفرما و فریلنسر، ۶ ماه اول کاملاً رایگان.",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "بهترین جایگزین پونیشا کدام است؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "بستگی دارد دنبال چه چیزی هستید: اگر «بدون درصد» میخواهید، پروژه‌آزاد ۰٪ میگیرد؛ اگر «پرداخت امن» میخواهید، پلتفرمهایی مثل پونیشا و کارلنسر آن را دارند.",
      },
    },
    {
      "@type": "Question",
      name: "پروژه‌آزاد رایگان است؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "۶ ماه اول کاملاً رایگان است. بعد از آن، پلن پایه فریلنسر همیشه رایگان میماند و پلن حرفهای با یک حق عضویت ماهیانه ثابت فعال میشود؛ قیمتش ۳۰ روز قبل از شروع پلنها اعلام میشود. ثبت پروژه برای کارفرما همیشه رایگان است.",
      },
    },
    {
      "@type": "Question",
      name: "در پروژه‌آزاد چطور پولم را میگیرم؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "قیمت پروژه توافقی است و تسویه مستقیم بین شما و طرف مقابل انجام میشود؛ پروژه‌آزاد پولی نگه نمیدارد و جابهجا نمیکند.",
      },
    },
    {
      "@type": "Question",
      name: "ثبتنام در پروژه‌آزاد به ایمیل نیاز دارد؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "نه. فقط شماره موبایل. ایمیل گرفته نمیشود و احراز هویت هم نیست.",
      },
    },
  ],
};

export default function PonishaAlternativePage() {
  return (
    <article className="max-w-[960px] mx-auto px-4 md:px-6 py-10 md:py-14 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-10 shadow-editorial space-y-5">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[var(--ink)] leading-tight">
          جایگزین پونیشا؛ وقتی نمیخواهید از هر پروژه ۱۵٪ بدهید
        </h1>

        <p className="text-base md:text-lg text-[var(--ink)] leading-relaxed tabular-nums">
          پونیشا بزرگترین نام فریلنسری ایران است — اما بزرگترین بودن به معنی ارزانترین بودن نیست. خیلیها سراغ جایگزین پونیشا میروند، نه چون پونیشا بد است، بلکه چون حسابوکتابش برایشان نمیصرفد: از هر پروژه ۱۰٪ از فریلنسر و ۵٪ از کارفرما کم میشود؛ یعنی از یک پروژه ۱۰ میلیون تومانی، ۱٬۵۰۰٬۰۰۰ تومان فقط واسطهگری میرود.
        </p>

        <p className="text-base md:text-lg text-[var(--ink)] leading-relaxed">
          پروژه‌آزاد برای همین ساخته شده: همان کار — ثبت پروژه، پیشنهاد، میزکار، تحویل، امتیاز —{" "}
          <strong>بدون اینکه درصدی از معامله کم شود.</strong>
        </p>
      </header>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">
          چرا آدمها دنبال جایگزین پونیشا میگردند؟
        </h2>
        <ol className="space-y-3 text-base text-[var(--ink)] leading-relaxed list-decimal list-inside tabular-nums">
          <li>
            <strong>کارمزد هر پروژه:</strong> فریلنسری که ماهانه ۲ پروژه ۱۰ میلیونی میگیرد، در مدل درصدی ماهانه ۲٬۰۰۰٬۰۰۰ تومان کارمزد میدهد. این عدد با بیشتر شدن کار، بیشتر میشود — نه کمتر.
          </li>
          <li>
            <strong>سقف پیشنهاد:</strong> در عضویت رایگان، تعداد پیشنهاد ماهانه محدود است؛ برای بیشتر پیشنهاد دادن باید پلن پولی گرفت.
          </li>
          <li>
            <strong>تماس سخت:</strong> اطلاعات تماس تا قبل از توافق دیده نمیشود و همهچیز باید از چت داخل سایت بگذرد؛ خیلیها میخواهند مستقیم زنگ بزنند.
          </li>
          <li>
            <strong>ثبتنام و احراز هویت:</strong> ایمیل، تایید ایمیل و احراز هویت — برای کسی که فقط میخواهد سریع شروع کند، اصطکاک است.
          </li>
        </ol>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-5">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">پروژه‌آزاد چه فرقی میکند؟</h2>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-right border-collapse text-sm md:text-base">
            <thead>
              <tr className="bg-[var(--surface-muted)] border-b border-[var(--border)]">
                <th className="py-3.5 px-4 font-bold text-[var(--ink)] rounded-tr-[10px] w-1/3">
                  چیزی که دنبالش هستید
                </th>
                <th className="py-3.5 px-4 font-bold text-[var(--brand)] rounded-tl-[10px] w-2/3">
                  در پروژه‌آزاد
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">بدون درصد معامله</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top tabular-nums">
                  <strong>۰٪</strong> — نه از فریلنسر، نه از کارفرما، هیچوقت. تنها درآمد سایت حق عضویت ماهیانه خودش است
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">هزینه واقعی یک پروژه ۱۰ میلیونی</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top tabular-nums">
                  <strong>۰ تومان</strong> از معامله کم میشود (در مدل درصدی: ۱٬۵۰۰٬۰۰۰ تومان)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">شروع بدون پول</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  <strong>۶ ماه اول کاملاً رایگان</strong> — بدون هیچ پلن و سقفی؛ بعد از آن فقط یک حق عضویت ماهیانه ثابت (بدون درصد)، با ماه اول رایگان برای هر دو طرف — قیمت پلنها ۳۰ روز قبل از شروعشان اعلام میشود
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">ثبت پروژه کارفرما</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  <strong>همیشه رایگان</strong>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">پیشنهاد نامحدود</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  در دوره رایگان، نامحدود؛ پلن پایه فریلنسر بعد از دوره رایگان هم همیشه رایگان میماند
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">تماس با طرف مقابل</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  چت داخل سایت + <strong>تماس درونبرنامهای</strong> + تماس تلفنی — شماره موبایل نمایش داده میشود
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">ثبتنام</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  <strong>فقط با شماره موبایل</strong> — بدون ایمیل، بدون احراز هویت
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">ورود</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  موبایل یا نام کاربری + رمز؛ ورود با گوگل هم هست، ولی فقط برای حساب موجود (گوگل حساب جدید نمیسازد)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">مسابقه</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  دارد — کارفرما مسابقه میگذارد، فریلنسرها طرح میدهند، یک برنده جایزه میگیرد (در پونیشا مسابقه نیست)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">خدمات آماده و پروژه اختصاصی</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  دارد — مثل همان سه راه استخدامی که میشناسید
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">
          جایگزینهای دیگر پونیشا چه میگویند؟
        </h2>
        <p className="text-base text-[var(--ink)] leading-relaxed">
          بازار فریلنسری ایران فقط پونیشا نیست؛ بد نیست گزینهها را کنار هم ببینید:
        </p>
        <ul className="space-y-2.5 text-base text-[var(--ink)] leading-relaxed list-disc list-inside tabular-nums">
          <li>
            <strong>کارلنسر:</strong> جایگزین مدرنتر پونیشا؛ کارمزد در پلن رایگان ۱۰٪ است و با عضویت ماهانه تا ۸–۹٪ کم میشود. طرح کارمزد صفر هم دارد ولی فقط برای پروژههایی که کارفرما را خودتان به سایت دعوت کرده باشید.
          </li>
          <li>
            <strong>پارسکدرز:</strong> قدیمی و تخصصی در برنامهنویسی؛ کارمزد حساب عادی ۱۵٪ و در پلنهای نقرهای/طلایی ۱۰٪.
          </li>
          <li>
            <strong>انجام میدم، دورکار و دیگران:</strong> هرکدام تمرکز خودشان را دارند (خدمات آماده، پروژههای سازمانی و…) و کارمزدشان بسته به پلن فرق میکند.
          </li>
        </ul>
        <p className="p-4 rounded-[12px] bg-[var(--surface-muted)] border border-[var(--border)] text-base text-[var(--ink)] leading-relaxed">
          تفاوت پروژه‌آزاد با همه اینها یک خط است:{" "}
          <strong>درصد صفر مطلق، نه درصدِ کمتر با پلن پولی.</strong> در بقیه پلتفرمها کارمزد را با خرید عضویت «کم» میکنید؛ در پروژه‌آزاد اصلاً کارمزدی نیست که بخواهید کمش کنید.
        </p>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">
          اما صادقانه: پروژه‌آزاد چه چیزی ندارد؟
        </h2>
        <ul className="space-y-3 text-base text-[var(--ink)] leading-relaxed list-disc list-inside tabular-nums">
          <li>
            <strong>پرداخت امن (امانت پول) ندارد.</strong> پروژه‌آزاد پولی بین کاربران جابهجا نمیکند؛ قیمت توافقی است و تسویه مستقیم بین خود طرفین انجام میشود. اگر امانتداری پول برایتان شرط اصلی است، پلتفرمهایی که پرداخت امن دارند (مثل پونیشا) آن را دارند و پروژه‌آزاد ندارد.
          </li>
          <li>
            <strong>جامعه کوچکتری دارد.</strong> پروژه‌آزاد تازه است و در ۶ ماه اول دنبال رسیدن به ۲۰۰ فریلنسر، ۱۰۰ کارفرما و ۳۰۰ پروژه است. اگر حجم بالای پروژه آماده برایتان مهمتر از کارمزد است، فعلاً جامعه بزرگتر را جای دیگری پیدا میکنید.
          </li>
          <li>
            <strong>داوری اختلاف بدون پول است.</strong> اختلاف فقط درباره تحویل و کیفیت کار است و رای آن «ادامه با اصلاح» / «فسخ توافق» / «تکمیل با تایید» است — تقسیم مبلغ در کار نیست، چون پولی دست سایت نیست.
          </li>
        </ul>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">
          مهاجرت از پونیشا به پروژه‌آزاد؛ سه قدم
        </h2>
        <ol className="space-y-2.5 text-base text-[var(--ink)] leading-relaxed list-decimal list-inside">
          <li>
            <strong>ثبتنام با موبایل</strong> — فقط شماره موبایل لازم است؛ ایمیل و احراز هویت نیست. (
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/auth/signup"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              ثبتنام
            </a>
            )
          </li>
          <li>
            <strong>پروفایل و نمونهکار را کامل کنید</strong> — مهارتها، عنوان شغلی و نمونهکارها؛ پروفایل شما همان چیزی است که کارفرما میبیند.
          </li>
          <li>
            <strong>شروع کنید</strong> — فریلنسرید؟{" "}
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/projects"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              پروژهها را ببینید و پیشنهاد بدهید
            </a>
            . کارفرمایید؟{" "}
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/projects/new"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              پروژه ثبت کنید
            </a>{" "}
            — ثبتش همیشه رایگان است.
          </li>
        </ol>
        <p className="text-base text-[var(--muted)] leading-relaxed">
          نیازی نیست حسابتان را جای دیگری ببندید؛ خیلیها هر دو را نگه میدارند و پروژههایی را که کارمزدشان نمیصرفد، در پروژه‌آزاد انجام میدهند.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">سوالات پرتکرار</h2>

        <div className="space-y-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">بهترین جایگزین پونیشا کدام است؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              بستگی دارد دنبال چه چیزی هستید: اگر «بدون درصد» میخواهید، پروژه‌آزاد ۰٪ میگیرد؛ اگر «پرداخت امن» میخواهید، پلتفرمهایی مثل پونیشا و کارلنسر آن را دارند. این صفحه هر دو را با عدد نشان داده تا خودتان انتخاب کنید.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">پروژه‌آزاد رایگان است؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              ۶ ماه اول کاملاً رایگان است — بدون هیچ پلن و سقفی. بعد از آن، پلن پایه فریلنسر همیشه رایگان میماند و پلن حرفهای با یک حق عضویت ماهیانه ثابت (بدون درصد) فعال میشود؛ قیمتش ۳۰ روز قبل از شروع پلنها اعلام میشود و ماه اولش برای هر دو طرف رایگان است. ثبت پروژه برای کارفرما همیشه رایگان است.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">در پروژه‌آزاد چطور پولم را میگیرم؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              قیمت پروژه توافقی است و تسویه مستقیم بین شما و طرف مقابل انجام میشود؛ پروژه‌آزاد پولی نگه نمیدارد، جابهجا نمیکند و در آن دخالتی ندارد.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">ثبتنام در پروژه‌آزاد به ایمیل نیاز دارد؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              نه. فقط شماره موبایل. ایمیل گرفته نمیشود و احراز هویت هم نیست. ورود با موبایل یا نام کاربری انجام میشود.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">آیا پروژه‌آزاد مثل پونیشا مسابقه دارد؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              بله — و این یکی از تفاوتهاست: در پروژه‌آزاد کارفرما مسابقه میگذارد و فریلنسرها طرح میدهند؛ در پونیشا مسابقه نیست.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">لینکهای داخلی</h2>
        <ul className="space-y-2.5 text-base text-[var(--ink)] leading-relaxed list-disc list-inside">
          <li>
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              خانه پروژه‌آزاد
            </a>{" "}
            — «کار را آزادانه انجام بده، بدون درصد»
          </li>
          <li>
            <Link
              href="/compare/projeazad-vs-ponisha"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              مقایسه کامل پروژه‌آزاد و پونیشا
            </Link>
          </li>
          <li>
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/projects"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              لیست پروژهها
            </a>
          </li>
          <li>
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/freelancers"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              فریلنسرها
            </a>
          </li>
          <li>
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/services"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              خدمات آماده
            </a>
          </li>
          <li>
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/contests"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              مسابقهها
            </a>
          </li>
          <li>
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/auth/signup"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              ثبتنام با موبایل
            </a>
          </li>
        </ul>
      </section>
    </article>
  );
}

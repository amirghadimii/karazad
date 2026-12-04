import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "پروژه‌آزاد یا پونیشا؟ مقایسه کارمزد و امکانات | بدون درصد معامله",
  description:
    "مقایسه پروژه‌آزاد و پونیشا: کارمزد، عضویت، پرداخت امن، تماس و ثبتنام. در پونیشا ۱۰٪ از فریلنسر + ۵٪ از کارفرما کم میشود؛ در پروژه‌آزاد ۰٪ — با عدد واقعی ببینید.",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "کارمزد پونیشا چقدر است؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "طبق قوانین عمومی پونیشا و اعلام بنیانگذار آن، ۱۰٪ از فریلنسر و ۵٪ از کارفرما — یعنی ۱۵٪ از هر معامله. در یک پروژه ۱۰ میلیون تومانی، ۱٬۵۰۰٬۰۰۰ تومان.",
      },
    },
    {
      "@type": "Question",
      name: "پروژه‌آزاد واقعاً بدون درصد است؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "بله. پروژه‌آزاد از هیچ معاملهای درصد نمیگیرد. درآمدش فقط حق عضویت ماهیانه ثابت خودش است؛ قیمت پلنها ۳۰ روز قبل از شروعشان اعلام میشود.",
      },
    },
    {
      "@type": "Question",
      name: "پروژه‌آزاد پرداخت امن دارد؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "نه. پروژه‌آزاد پولی بین کاربران جابهجا نمیکند؛ قیمت پروژه توافقی است و تسویه مستقیم بین کارفرما و فریلنسر انجام میشود.",
      },
    },
    {
      "@type": "Question",
      name: "ثبتنام در پروژه‌آزاد با چی انجام میشود؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "فقط با شماره موبایل. ایمیل گرفته نمیشود و هیچ احراز هویتی هم نیست.",
      },
    },
    {
      "@type": "Question",
      name: "در پروژه‌آزاد چطور با طرف مقابل تماس بگیرم؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "هم درون برنامه (تماس درونبرنامهای در میزکار پروژه) و هم با گوشی — شماره موبایل طرف مقابل نمایش داده میشود.",
      },
    },
  ],
};

function UnverifiedBadge() {
  return (
    <span className="inline-block px-2 py-0.5 mr-1.5 rounded-full text-xs font-medium bg-[var(--amber)]/15 text-[#92400E]">
      «بهتأیید»
    </span>
  );
}

export default function CompareProjeAzadVsPonishaPage() {
  return (
    <article className="max-w-[960px] mx-auto px-4 md:px-6 py-10 md:py-14 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-10 shadow-editorial space-y-5">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[var(--ink)] leading-tight">
          پروژه‌آزاد یا پونیشا؟ مقایسه کامل کارمزد، امکانات و هزینه واقعی
        </h1>

        <p className="text-base md:text-lg text-[var(--ink)] leading-relaxed">
          پونیشا قدیمیترین و بزرگترین بازار کار آنلاین ایران است و اسمش را تقریباً همه شنیدهاند. پروژه‌آزاد تازه وارد همین میدان شده، با یک تفاوت اصلی:{" "}
          <strong>هیچ درصدی از هیچ معاملهای نمیگیرد.</strong> این صفحه دو پلتفرم را کنار هم میگذارد تا با عدد واقعی تصمیم بگیرید — نه با شعار.
        </p>

        <blockquote className="bg-[var(--surface-muted)] border-r-4 border-[var(--brand)] rounded-[12px] p-4 md:p-5 text-sm md:text-base text-[var(--muted)] leading-relaxed">
          این مقایسه بر اساس اطلاعات عمومی منتشرشده نوشته شده است: قوانین عمومی پونیشا و مصاحبه بنیانگذار آن درباره کارمزد، و بیزینس پلن و اسناد رسمی پروژه‌آزاد. هیچ متنی از سایت پونیشا کپی نشده است.
        </blockquote>
      </header>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-5">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">جدول مقایسه</h2>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-right border-collapse text-sm md:text-base">
            <thead>
              <tr className="bg-[var(--surface-muted)] border-b border-[var(--border)]">
                <th className="py-3.5 px-4 font-bold text-[var(--ink)] rounded-tr-[10px] w-1/4"></th>
                <th className="py-3.5 px-4 font-bold text-[var(--ink)] w-[37.5%]">پونیشا</th>
                <th className="py-3.5 px-4 font-bold text-[var(--brand)] rounded-tl-[10px] w-[37.5%]">پروژه‌آزاد</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">کارمزد از فریلنسر</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top tabular-nums">۱۰٪ از مبلغ پروژه</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top tabular-nums">
                  <strong>۰٪ — هیچوقت</strong>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">کارمزد از کارفرما</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top tabular-nums">۵٪ از مبلغ پروژه</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top tabular-nums">
                  <strong>۰٪ — هیچوقت</strong>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">هزینه یک پروژه ۱۰٬۰۰۰٬۰۰۰ تومانی</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top tabular-nums">
                  ۱٬۵۰۰٬۰۰۰ تومان از معامله کم میشود (۱٬۰۰۰٬۰۰۰ از فریلنسر + ۵۰۰٬۰۰۰ از کارفرما)
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top tabular-nums">
                  <strong>۰ تومان</strong> از معامله کم میشود
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">ثبت پروژه برای کارفرما</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  با هزینه ثبت (مبلغ ثبت پروژه از کارفرما گرفته میشود)
                  <UnverifiedBadge />
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  <strong>همیشه رایگان</strong>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">عضویت فریلنسر</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  رایگان با سهمیه ماهانه محدود برای ارسال پیشنهاد؛ پلنهای برنزی/نقرهای/طلایی پولی
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  در شروع <strong>هیچ پلنی نیست — همهچیز رایگان و نامحدود</strong>؛ بعد از جذب کاربر فقط یک حق عضویت ماهیانه ثابت (بدون درصد از معامله) میگیرد، پلن پایه همیشه رایگان — قیمت پلنها ۳۰ روز قبل از شروعشان اعلام میشود
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">ماه اول عضویت</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  —
                  <UnverifiedBadge />
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  وقتی پلنها بیایند، ماه اول برای کارفرما و فریلنسر هر دو <strong>رایگان</strong> است
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">پرداخت امن (امانت پول)</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  دارد — مبلغ پیش پلتفرم میماند تا کارفرما تایید کند
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  <strong>ندارد</strong> — پروژه‌آزاد پولی بین کاربران جابهجا نمیکند؛ قیمت توافقی است و تسویه مستقیم بین خود طرفین انجام میشود
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">کیف پول و برداشت</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">دارد</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">ندارد</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">داوری اختلاف</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">دارد — داوری با تقسیم مبلغ</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  دارد — ولی <strong>بدون پول</strong>: فقط «ادامه با اصلاح» / «فسخ توافق» / «تکمیل با تایید»
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">تماس کارفرما و فریلنسر</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  چت داخل سایت؛ اطلاعات تماس تا قبل از توافق نمایش داده نمیشود
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  چت داخل سایت + <strong>تماس درونبرنامهای</strong> + تماس تلفنی — شماره موبایل نمایش داده میشود
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">ثبتنام</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">ایمیل + موبایل، با تایید ایمیل</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  <strong>فقط با شماره موبایل</strong>؛ بدون ایمیل
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">ورود</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">ایمیل/موبایل + رمز</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  موبایل یا نام کاربری + رمز؛ ورود با گوگل هم هست (فقط برای حساب موجود — گوگل حساب جدید نمیسازد)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">احراز هویت</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  دارد (تایید هویت کاربر)
                  <UnverifiedBadge />
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  <strong>هیچ احراز هویتی نیست</strong>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">سه راه استخدام</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">ثبت پروژه، خدمات آماده، پروژه اختصاصی</td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  ثبت پروژه، خدمات آماده، پروژه اختصاصی + <strong>مسابقه</strong> (در پونیشا مسابقه نیست)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">سابقه و جامعه</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  از دی ۱۳۹۰؛ یکی از بزرگترین جامعههای فریلنسری ایران
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  تازهکار؛ جامعه در حال رشد (هدف: ۲۰۰ فریلنسر، ۱۰۰ کارفرما، ۳۰۰ پروژه در ۶ ماه اول)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[var(--ink)] align-top">هزینه برجسته کردن پروژه</td>
                <td className="py-3.5 px-4 text-[var(--muted)] align-top">
                  —
                  <UnverifiedBadge />
                </td>
                <td className="py-3.5 px-4 text-[var(--ink)] align-top">
                  اختیاری — قیمتش موقع راهاندازی اعلام میشود
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">
          مثال با عدد واقعی: پروژه ۱۰٬۰۰۰٬۰۰۰ تومانی
        </h2>
        <ul className="space-y-3 text-base text-[var(--ink)] leading-relaxed list-disc list-inside tabular-nums">
          <li>
            <strong>در پونیشا:</strong> ۱۰٪ از فریلنسر (۱٬۰۰۰٬۰۰۰ تومان) + ۵٪ از کارفرما (۵۰۰٬۰۰۰ تومان) ={" "}
            <strong>۱٬۵۰۰٬۰۰۰ تومان</strong> از این یک معامله کم میشود. اگر فریلنسر در ماه ۲ پروژه ۱۰ میلیونی بگیرد، ۲٬۰۰۰٬۰۰۰ تومان فقط کارمزد داده است.
          </li>
          <li>
            <strong>در پروژه‌آزاد:</strong> <strong>۰ تومان</strong> از معامله کم میشود. حق عضویت ماهیانهاش یک مبلغ ثابت است، نه درصدی از پروژه؛ هرچه فریلنسر بیشتر کار کند، سهم سایت از هر پروژه کمتر میشود — و در ۶ ماه اول که همهچیز رایگان است، سهم سایت{" "}
            <strong>صفر مطلق</strong> است.
          </li>
        </ul>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-6">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">کدام برای شما بهتر است؟</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-[12px] bg-[var(--surface-muted)] border border-[var(--border)] space-y-3">
            <p className="font-bold text-[var(--ink)]">پونیشا بهتر است اگر:</p>
            <ul className="space-y-2 text-sm md:text-base text-[var(--ink)] leading-relaxed list-disc list-inside">
              <li>میخواهید پول پروژه پیش یک واسطه امانت بماند تا کار تایید شود (پرداخت امن)؛</li>
              <li>به بزرگترین جامعه فریلنسر و کارفرمای ایران و حجم بالای پروژه نیاز دارید؛</li>
              <li>داوری مالی رسمی برایتان مهم است.</li>
            </ul>
          </div>

          <div className="p-5 rounded-[12px] bg-[var(--brand)]/5 border border-[var(--brand)]/25 space-y-3">
            <p className="font-bold text-[var(--brand)]">پروژه‌آزاد بهتر است اگر:</p>
            <ul className="space-y-2 text-sm md:text-base text-[var(--ink)] leading-relaxed list-disc list-inside">
              <li>نمیخواهید از هر پروژه ۱۵٪ بدهید و ماهانه چند پروژه میگیرید؛</li>
              <li>میخواهید مستقیم با طرف مقابل حرف بزنید و تماس بگیرید — هم درون برنامه، هم با گوشی؛</li>
              <li>نمیخواهید ایمیل بدهید یا احراز هویت شوید — ثبتنام فقط با موبایل است؛</li>
              <li>کارفرمایید و میخواهید ثبت پروژهتان همیشه رایگان باشد.</li>
            </ul>
          </div>
        </div>

        <p className="p-4 rounded-[12px] bg-[var(--surface-muted)] border border-[var(--border)] text-base text-[var(--ink)] leading-relaxed">
          <strong>صادقانه:</strong> پروژه‌آزاد پرداخت امن ندارد — اگر امانتداری پول برایتان شرط اصلی است، فعلاً پونیشا آن را دارد و پروژه‌آزاد ندارد. پروژه‌آزاد در عوض درصد نمیگیرد و تماس مستقیم میدهد. انتخاب با نوع کار شماست.
        </p>
      </section>

      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-6 md:p-8 shadow-editorial space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">چطور در پروژه‌آزاد شروع کنید؟</h2>
        <ol className="space-y-2.5 text-base text-[var(--ink)] leading-relaxed list-decimal list-inside">
          <li>
            با شماره موبایل ثبتنام کنید — ایمیل لازم نیست. (
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/auth/signup"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              ثبتنام در پروژه‌آزاد
            </a>
            )
          </li>
          <li>پروفایل و نمونهکارها را کامل کنید.</li>
          <li>
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/projects"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              پروژهها را ببینید
            </a>{" "}
            یا{" "}
            <a
              href="https://karazad.amir-ghadimiiiii.workers.dev/freelancers"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              فریلنسرها را پیدا کنید
            </a>
            .
          </li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">سوالات پرتکرار</h2>

        <div className="space-y-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">کارمزد پونیشا چقدر است؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed tabular-nums">
              طبق قوانین عمومی پونیشا و اعلام بنیانگذار آن، ۱۰٪ از فریلنسر و ۵٪ از کارفرما — یعنی ۱۵٪ از هر معامله. در یک پروژه ۱۰ میلیون تومانی، ۱٬۵۰۰٬۰۰۰ تومان.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">پروژه‌آزاد واقعاً بدون درصد است؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              بله. پروژه‌آزاد از هیچ معاملهای درصد نمیگیرد — نه از فریلنسر، نه از کارفرما. درآمدش فقط حق عضویت ماهیانه ثابت خودش است؛ قیمت پلنها ۳۰ روز قبل از شروعشان اعلام میشود و در ۶ ماه اول همهچیز رایگان است.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">پروژه‌آزاد پرداخت امن دارد؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              نه. پروژه‌آزاد پولی بین کاربران جابهجا نمیکند و امانتداری نمیکند؛ قیمت پروژه توافقی است و تسویه مستقیم بین کارفرما و فریلنسر انجام میشود. اختلاف فقط درباره تحویل و کیفیت کار است و رای آن بدون جابهجایی پول است.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">ثبتنام در پروژه‌آزاد با چی انجام میشود؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              فقط با شماره موبایل. ایمیل گرفته نمیشود و هیچ احراز هویتی هم نیست. ورود بعداً با موبایل یا نام کاربری (و رمز) یا با گوگل برای حسابهای موجود انجام میشود.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">پروژه‌آزاد مسابقه هم دارد؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              بله — کارفرما مسابقه میگذارد، چند فریلنسر طرح میدهند و یک برنده جایزه میگیرد. این قابلیت در پونیشا نیست و از فیچرهای اضافه پروژه‌آزاد است.
            </p>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[16px] p-5 md:p-6 shadow-editorial space-y-2">
            <h3 className="text-lg font-bold text-[var(--ink)]">در پروژه‌آزاد چطور با طرف مقابل تماس بگیرم؟</h3>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              هم درون برنامه (تماس درونبرنامهای در میزکار پروژه) و هم با گوشی — شماره موبایل طرف مقابل نمایش داده میشود.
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
          <li>
            <Link
              href="/ponisha-alternative"
              className="text-[var(--brand)] font-bold underline underline-offset-4 hover:text-[var(--accent-interactive)]"
            >
              جایگزین پونیشا
            </Link>{" "}
            — اگر دنبال جایگزین پونیشا هستید
          </li>
        </ul>
      </section>
    </article>
  );
}

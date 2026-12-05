# ممیزی فرانت‌اند — پروژه‌آزاد — ۲۰۲۶-۱۲-۰۵

- **مخزن:** https://github.com/amirghadimii/karazad — شاخه `main`
- **HEAD بررسی‌شده:** `a8cc4a4` («Remove remaining spaced in-app calling line on compare page») — مطابق انتظار؛ تایید شده با `api.github.com/repos/amirghadimii/karazad/commits`.
- **دیپلوی زنده:** https://karazad.amir-ghadimiiiii.workers.dev/ — فقط GET خواندنی. بررسی زنده در ۲۰۲۶-۱۲-۰۵ حدود ۰۲:۳۰ تا ۰۳:۰۰ تهران انجام شد، هم‌زمان با اجرای chaos-test seed روی همان دیپلویمنت؛ بنابراین وضعیت‌های زنده یک «لحظه متحرک» هستند (رجوع به یافته F3).
- **روش:** خواندن مستقیم کد (clone از طریق tarball)؛ هیچ استنباطی از روی نام فایل انجام نشده. هر ادعا دارای `file:line` دقیق است.

## خلاصه اجرایی

فرانت‌اند از نظر ساختاری سالم است: همه ۳۲ صفحه وجود دارند، داده واقعی از D1 می‌خوانند، همه `fetch`ها به روت API موجود با متد درست می‌رسند، هیچ کامپوننت مرده‌ای نیست، و شکاف‌های UI ممیزی ۴ دسامبر (نمایش تلفن، ویرایش پروژه/پیشنهاد، ایجاد خدمت و مسابقه، فرم اختلاف و امتیاز) همگی در کد بسته شده‌اند. حذف تماس درون‌برنامه‌ای در فرانت‌اند کامل است.

اما **دو مشکل در سطح مسدودکننده لانچ** وجود دارد که هر دو از یک الگو هستند — همان الگوی تماس درون‌برنامه‌ای (چیزی در UI دیده می‌شود که پشت آن واقعیت نیست):
1. **داده هویتی جعلی که به‌عنوان داده واقعی نمایش داده می‌شود:** «سابقه همکاری با سهراب کریمی» روی کارت **همه** فریلنسرها، و شخصیت ساختگی «مریم حسینی» در هیرو و بخش نظر کاربران در خانه.
2. **ناپایداری زنده:** همان URL در فاصله چند دقیقه ۲۰۰، ۳۰۷، ۵۰۰ و ۵۰۳ می‌دهد — وضعیت لانچ از روی زنده قابل تایید نیست (احتمالاً اثر chaos-test هم‌زمان است، ولی باید بعد از آن دوباره چک شود).

بقیه یافته‌ها وعده‌های مستند بدون کد هستند (تمدید مهلت، ذخیره جست‌وجو/پروژه، گزارش تخلف، اعلان ایمیلی، زبان‌ها/تحصیلات در پروفایل، موزاییک نمونه‌کار در خانه) و چند نقص جزئی (اعلان‌ها هرگز خوانده نمی‌شوند، نشان «خوانده‌نشده» صندوق پیام هیچ‌وقت کم نمی‌شود، فایل در میزکار فقط لینک است).

## ۱. نقشه صفحات و کامپوننت‌ها

### ۱.۱ همه صفحات (۳۲ فایل `page.tsx`) — همه با داده واقعی D1

| صفحه | داده واقعی؟ | توضیح |
|---|---|---|
| `/` (خانه) | بله + fallback جعلی | `src/app/page.tsx:21-96` هفت کوئری D1 (دسته‌ها، پروژه‌ها، فریلنسرهای برتر، خدمات)؛ ولی fallback هاردکد شده دارد — یافته F1/F2 |
| `/projects` | بله | فیلتر دسته/بودجه/مرتب‌سازی؛ `src/app/projects/page.tsx:30-69` |
| `/projects/[id]` | بله | جزئیات + `DirectContact` فقط پس از توافق؛ `src/app/projects/[id]/page.tsx:119-129` |
| `/projects/[id]/proposals` | بله | `ProposalActions` وصل است؛ `src/app/projects/[id]/proposals/page.tsx:95` |
| `/projects/[id]/edit` | بله | `ProjectEditForm` + `PATCH /api/projects/[id]` |
| `/projects/new` | ریدایرکت | فقط `redirect("/new-project")` — `src/app/projects/new/page.tsx:3-5` |
| `/new-project` | بله | ورود اجباری؛ پیش‌پر کردن پروژه خصوصی با `?freelancer=` |
| `/freelancers` | بله | فیلتر امتیاز/دسته/مرتب‌سازی؛ ولی کارت دارای متن جعلی — یافته F1 |
| `/freelancers/[id]` | بله | تب‌ها + `DirectContact` برای کاربر واردشده |
| `/contests` | بله | دکمه «ایجاد مسابقه جدید» درست به `/contests/new` می‌رود — `src/app/contests/page.tsx:76` (در ممیزی ۴ دسامبر به `/new-project` می‌رفت؛ اصلاح شده) |
| `/contests/[id]` | بله | ارسال اثر + انتخاب برنده وصل است؛ `src/components/ContestClient.tsx:39,63` |
| `/contests/new` | بله | `NewContestForm` + `POST /api/contests` |
| `/services` | بله | فیلتر دسته + مرتب‌سازی قیمت |
| `/services/[id]` | بله | `ServiceOrderButton` + `POST /api/services/[id]/order` |
| `/services/new` | بله | `NewServiceForm` + `POST /api/services` |
| `/categories` و `/categories/[slug]` | بله | ۸ دسته از D1 |
| `/dashboard` | بله | پروژه‌ها، پیشنهادها، دعوت‌ها، اعلان‌ها از D1؛ `src/app/dashboard/page.tsx:72-74` |
| `/messages` | بله | رشته‌ها از `agreements` + `messages`؛ ولی شمارنده خوانده‌نشده اشتباه است — یافته F5 |
| `/workspace/[id]` | بله | چت + تحویل + اصلاح (حداکثر ۳ دور) + اختلاف + امتیاز؛ `src/components/WorkspaceClient.tsx:215,268,317,340` |
| `/profile/edit` | بله | داده اولیه از سرور (`getCurrentUser`) پاس داده می‌شود؛ `src/app/profile/edit/page.tsx:17-24` |
| `/admin` | بله | `AdminClient` + `GET /api/admin/overview` |
| `/auth/login` ،`/auth/signup` ،`/auth/forgot` | فرم واقعی | فقط موبایل/نام کاربری؛ بدون فیلد ایمیل (F6) |
| `/about` ،`/help` ،`/terms` ،`/privacy` ،`/pro` ،`/compare/projeazad-vs-ponisha` ،`/ponisha-alternative` | صفحات متنی | بدون D1 (درست است)؛ `/pro` صادقانه «به‌زودی» است |

### ۱.۲ کامپوننت‌های مشترک (۲۷ فایل در `src/components/`)

**هیچ کامپوننت مرده‌ای نیست** — هر ۲۷ کامپوننت حداقل در یک فایل استفاده شده‌اند (بررسی با grep نام هر کامپوننت در کل `src`). اتصال‌های کلیدی:
- `src/app/layout.tsx:47-50` — `DeferredStyles`، `ServiceWorkerRegister`، `InstallPromptBanner`، `HeaderNav` همه رندر می‌شوند.
- `DynamicClients.tsx` سه `Lazy*` برای `WorkspaceClient`، `FreelancerProfileClient`، `ContestClient` دارد.
- `DirectContact` در ۳ جا استفاده می‌شود: `src/app/freelancers/[id]/page.tsx:200`، `src/app/projects/[id]/page.tsx:257`، `src/app/workspace/[id]/page.tsx:116`.

## ۲. یافته‌ها

| # | ویژگی | وعده مستند (file:line) | اثبات کد (file:line یا ABSENT) | اثبات زنده (URL + وضعیت) | شدت |
|---|---|---|---|---|---|
| F1 | «سابقه همکاری با» واقعی روی کارت فریلنسر | `ui-ux-spec.md:86` — کارت فریلنسر: «سابقه همکاری با … (نام کارفرمای واقعی)» | **متن جعلی هاردکد شده روی کارت همه فریلنسرها:** `src/app/freelancers/page.tsx:222` — `سابقه همکاری با سهراب کریمی` (ثابت، بدون هیچ کوئری)؛ تکرار در خانه `src/app/page.tsx:387` | `GET /freelancers` → ۲۰۰ و شامل «سهراب کریمی» (grep=۱)؛ `GET /` → ۲۰۰ و شامل «سهراب کریمی» (grep=۱) | **مسدودکننده لانچ** |
| F2 | هیرو و بخش «نظر کاربران» خانه با داده واقعی | `master-prompt.md:25` — «داده‌های نمایشی، ساختگی و مشخصاً نمونه هستند» (یعنی داده ساختگی باید مشخصاً نمونه باشد، نه به‌جای واقعیت) | هیرو: اگر فریلنسر نباشد، شخصیت ساختگی نشان می‌دهد: `src/app/page.tsx:145-147` (`featuredFreelancer?.name \|\| "مریم حسینی"`) و `src/app/page.tsx:157-161` (`"طراح ارشد UI/UX"`) و `src/app/page.tsx:159` (`ratingAvg \|\| 5` ،`ratingCount \|\| 3`). بخش نظر کاربران کاملاً هاردکد و منسوب به شخص واقعی‌نما است: `src/app/page.tsx:441-444` — «مریم حسینی — طراح رابط کاربری اپلیکیشن مالی، تحویل ۵ روزه» + نقل‌قول «…کل مبلغ توافقی بدون کسر هیچ کارمزدی به دستم رسید.» | `GET /` → ۲۰۰ و شامل «مریم حسینی» (grep=۱) — نقل‌قول ساختگی هم‌اکنون زنده است | **مسدودکننده لانچ** |
| F3 | پایداری دیپلوی زنده | — (پیش‌فرض لانچ: صفحات اصلی پایدار ۲۰۰ بدهند) | کد صفحه‌ها سالم است؛ ناپایداری در سمت اجراست، نه در فرانت‌اند | **نوسان در بازه چند دقیقه:** دور اول: `/contests` ۵۰۳، `/services` ۵۰۳، `/categories` ۵۰۳، `/messages` ۵۰۳؛ دور دوم: هر چهارتا ۲۰۰ (به‌جز `/messages` که ۵۰۳ با `error code: 1102` ماند). سه دور تکرار بدون `-L`: `/auth/login` = ۵۰۰، ۲۰۰، ۲۰۰؛ `/dashboard` = ۳۰۷، ۵۰۳، ۳۰۷؛ `/profile/edit` = ۵۰۳، ۳۰۷، ۵۰۳؛ `/messages` = ۵۰۳، ۵۰۰، ۳۰۷؛ `/services/new` = ۵۰۰، ۳۰۷، ۳۰۷. بدنه ۵۰۳ فقط `Internal Server Error` است. هم‌زمان chaos-test seed روی همان دیپلویمنت در جریان بود، پس علت قطعی مشخص نیست — **باید بعد از پایان chaos-test دوباره چک شود** | **مسدودکننده لانچ (تا زمان تایید مجدد)** |
| F4 | اعلان‌ها: خوانده‌شده + لینک | `phases-tasks.md:191` (F9) — «اعلان‌ها: ۸ رویداد کامل + API لیست/خوانده‌شده»؛ `features-flow.md:74` — «اعلان‌ها (پیشنهاد جدید، پیام، تحویل، … اختلاف)» | نوشتن اعلان در ۸ روت API هست، ولی **خواندن ناقص است:** `src/app/dashboard/page.tsx:399-418` فقط ۶ اعلان آخر را با `title`/`body` نشان می‌دهد، بدون لینک (ستون `link` در `src/db/schema.ts` وجود دارد و در روت‌ها پر می‌شود، مثلاً `src/app/api/proposals/[id]/accept/route.ts:76`، ولی هیچ‌جا رندر نمی‌شود) و بدون دکمه «خوانده شد». `isRead` فقط موقع insert مقدار `0` می‌گیرد (`src/app/api/projects/[id]/proposals/route.ts:85` و ۷ جای مشابه) و **هیچ‌جا به ۱ تبدیل نمی‌شود** (grep `isRead` خارج از schema فقط insertها را می‌دهد). **روت `/api/notifications` اصلاً وجود ندارد** (درخت `src/app/api` را ببینید). | داشبورد با `-L` → ۲۰۰ (بعد از ریدایرکت لاگین)؛ محتوای اعلان بدون لاگین قابل مشاهده نیست | nice-to-have |
| F5 | نشان «خوانده‌نشده» صندوق پیام | `features-flow.md:74` — اعلان پیام؛ رفتار مورد انتظار: پیام خوانده‌شده دیگر «خوانده‌نشده» نباشد | جدول `messages` در `src/db/schema.ts` **ستون `isRead` ندارد.** شمارنده در `src/app/messages/page.tsx:75` همه پیام‌های طرف مقابل از ابتدا تا حالا را می‌شمارد: `projMsgs.filter((m) => m.senderId !== user.id).length` — و در `src/app/messages/page.tsx:137-139` به‌صورت «N پیام» نمایش داده می‌شود. این عدد **هیچ‌وقت کم نمی‌شود**، حتی بعد از خواندن گفتگو. | `/messages` در دور اول ۵۰۳، بعد ۳۰۷ (ریدایرکت لاگین) — محتوای داخلی بدون لاگین قابل چک نیست | nice-to-have |
| F6 | درخواست تمدید مهلت در میزکار | `features-flow.md:67` — «میزکار، چت، تحویل کار، درخواست تمدید مهلت» | **ABSENT** — grep `تمدید` در کل `src/` صفر نتیجه می‌دهد؛ نه UI، نه API، نه ستون دیتابیس | — | nice-to-have |
| F7 | ذخیره جست‌وجو / ذخیره پروژه | `features-flow.md:65` — «جست‌وجوی پروژه (دسته، بودجه، مهارت، جدیدترین)، ذخیره جست‌وجو/پروژه» | **ABSENT** — grep `ذخیره‌شده\|نشان\|bookmark\|علاقه‌مندی` در `src/` صفر نتیجه؛ هیچ دکمه ذخیره و هیچ روت API برای آن نیست | — | nice-to-have |
| F8 | گزارش تخلف (کاربر/پروژه) | `features-flow.md:77` — «گزارش تخلف / گزارش کاربر و پروژه»؛ `features-flow.md:108` — «مدیریت … گزارش تخلف» | **ABSENT** — هیچ دکمه/فرم گزارش در هیچ صفحه‌ای نیست؛ فقط در `src/app/terms/page.tsx:55` گفته شده «برای … گزارش تخلف می‌توانید از طریق ایمیل …» (یعنی مسیر گزارش = ایمیل خارج از سامانه). در پنل مدیر هم بخش گزارش تخلف نیست (`AdminClient` فقط overview/users/disputes دارد) | — | nice-to-have |
| F9 | اعلان ایمیلی | `features-flow.md:74` — «اعلان‌ها … + ایمیل» | **ABSENT** — هیچ زیرساخت ایمیل در کد نیست: grep `nodemailer\|resend\|sendmail\|smtp\|sendEmail` در `src/` و `package.json` صفر نتیجه. `src/lib/sms.ts:4` هم صراحتاً می‌گوید هیچ SDK پیامکی/ایمیلی نیست (`no SMS_* / KAVENEGAR_* / RESEND_*`). ایمیل پشتیبانی `support@projeazad.ir` در فوتر هست ولی دامنه هنوز ثبت نشده است | — | nice-to-have |
| F10 | زبان‌ها و تحصیلات/سابقه در پروفایل | `features-flow.md:63` — «پروفایل عمومی: عنوان، بیو، مهارت‌ها، نمونه‌کارها (گالری با قیمت شروع)، زبان‌ها، تحصیلات/سابقه» | **ABSENT** — جدول `users` در `src/db/schema.ts:3-31` ستون `languages` یا `education` ندارد؛ `src/components/ProfileEditForm.tsx` فقط name/title/bio/city/skills/avatar را ویرایش می‌کند؛ پروفایل عمومی هم این دو بخش را ندارد | — | nice-to-have |
| F11 | موزاییک نمونه‌کارهای برتر + «از ثبت تا تحویل» در خانه | `ui-ux-spec.md:78` — «نمونه‌کارهای برتر: گرید تصاویر واقعی نمونه‌کار (موزاییک)»؛ `features-flow.md:114` — خانه شامل «…، نمونه‌کارها، «از ثبت تا تحویل»» | **ABSENT** — بخش‌های خانه (`src/app/page.tsx`، تیترهای `h2` در خطوط ۱۹۶، ۲۴۲، ۳۲۹، ۴۴۱، ۴۷۲، ۵۰۰، ۵۱۹، ۵۸۵): دسته‌ها، جدیدترین پروژه‌ها، برترین فریلنسرها، نظر ساختگی، دو کارت CTA کارفرما/فریلنسر، خدمات آماده، CTA نهایی. نه گرید نمونه‌کار هست، نه مراحل «از ثبت تا تحویل». | `GET /` → ۲۰۰؛ تایید بصری بخش‌ها از HTML | nice-to-have |
| F12 | ارسال فایل در میزکار (چت و تحویل) | `features-flow.md:38` — «میزکار باز می‌شود: چت، فایل، مرحله‌ها» | **نیمه‌موجود — فقط لینک، نه آپلود:** ضمیمه چت یک `input type="text"` برای «لینک فایل ضمیمه (اختیاری)» است — `src/components/WorkspaceClient.tsx:187-196`؛ تحویل هم «لینک فایل تحویلی (اختیاری)» — `src/components/WorkspaceClient.tsx:297`. هیچ file picker در میزکار نیست، در حالی که `POST /api/upload` وجود دارد و فقط آواتار (`ProfileEditForm.tsx:40`) از آن استفاده می‌کند. کاربر برای تحویل فایل باید جای دیگری هاست کند و لینک بدهد. | — | nice-to-have |
| F13 | آدرس واقعی + تلفن + واتس‌اپ در فوتر/تماس | `ui-ux-spec.md:97` — «فوتر: آدرس واقعی + شماره تلفن پاسخگو + ساعت کاری شنبه تا پنجشنبه + ایمیل پشتیبانی + لینک واتس‌اپ با پیام آماده. نقشه نشان/مپیر (نه گوگل).» | **نیمه‌موجود:** فوتر `src/app/layout.tsx:54-108` فقط ایمیل `support@projeazad.ir` + ساعات «شنبه تا پنجشنبه، ۹ تا ۱۸» دارد؛ **بدون آدرس، بدون شماره تلفن، بدون لینک واتس‌اپ، بدون نقشه.** صفحه تماس (`src/app/about/page.tsx`) هم فقط همان ایمیل را دارد. | — | nice-to-have |
| F14 | صفحات جزئیات داینامیک در سایت‌مپ | `sitemap.md` / انتظار سئو: URLهای محتوایی در سایت‌مپ باشند | `src/app/sitemap.ts` فقط ۱۷ روت ثابت + ۸ دسته را لیست می‌کند؛ `/projects/[id]`، `/freelancers/[id]`، `/services/[id]`، `/contests/[id]` (داینامیک، بدون fetch از D1) **در سایت‌مپ نیستند.** همچنین `/profile/edit`، `/contests/new`، `/services/new` در سایت‌مپ هستند در حالی که برای مهمان ۳۰۷ به `/auth/login` می‌دهند (بات گوگل به لاگین می‌رسد). در عوض: هیچ ورودی ۴۰۴ در سایت‌مپ نیست و `/projects/new` به‌درستی غایب است (ریدایرکت به `/new-project`). | `GET /sitemap.xml` → ۲۰۰ با ۲۵ URL؛ همه اسلاگ‌های دسته با seed مطابقت دارند (`src/app/api/seed/route.ts:79-86`) | nice-to-have |
| F15 | روت `GET /api/auth/me` | — (روت داخلی) | وجود دارد (`src/app/api/auth/me/route.ts: GET`) ولی **هیچ فراخواننده‌ای در کل `src` ندارد** (grep `api/auth/me` صفر نتیجه) — روت مرده | — | nice-to-have |
| F16 | تب‌های پروفایل فریلنسر | `ui-ux-spec.md:87` — «تب‌ها (درباره / نمونه‌کارها / پروژه‌ها / نظرات)»؛ `phases-tasks.md:54` (T2.2.2) — «تب‌ها، سایدبار آمار، نمونه‌کار» | تب‌ها در `src/components/FreelancerProfileClient.tsx:32` چهارتاست: درباره / نمونه‌کارها / نظرات / **مهارت‌ها** — **تب «پروژه‌ها» نیست** و به‌جای آن «مهارت‌ها» آمده. تب نمونه‌کارها هم لیست خدمات فریلنسر است (نه افزودن نمونه‌کار مستقل — T2.2.3 عملاً از طریق «تعریف خدمت» پوشش داده شده؛ اگر خدمت نداشته باشد «نمونه‌کاری ثبت نشده است» — `FreelancerProfileClient.tsx:85-89`) | `GET /freelancers/user-fl-2` → ۲۰۰ | nice-to-have |
| F17 | نرخ واقعی فریلنسر + میانگین زمان پاسخ | `ui-ux-spec.md:86` — کارت فریلنسر: «نرخ با واحد تومان»؛ `ui-ux-spec.md:87` — پروفایل: «میانگین زمان پاسخ» | **متن عمومی به‌جای عدد واقعی:** `src/app/freelancers/page.tsx:247` — «نرخ: توافقی (تومان) — بدون درصد» برای همه کارت‌ها یکسان است؛ در `src/db/schema.ts` فیلد نرخ ساعتی/پروژه‌ای یا زمان پاسخ وجود ندارد و پروفایل عمومی هم زمان پاسخ ندارد | — | nice-to-have |

## ۳. بررسی اتصال فرم‌ها به API (همه وصل‌اند)

هر `fetch` در `src/app` و `src/components` با روت و متد متناظر در `src/app/api` تطبیق داده شد — **همه ۲۸ فراخوانی به روت موجود با متد درست می‌رسند.** نمونه:

| فراخواننده | هدف | روت + متد |
|---|---|---|
| `ProfileEditForm.tsx:40,77` | آپلود آواتار + ذخیره پروفایل | `POST /api/upload`؛ `PATCH /api/profile` (`src/app/api/profile/route.ts:12`) |
| `ProjectEditForm.tsx:37` | ویرایش پروژه | `PATCH /api/projects/[id]` (`src/app/api/projects/[id]/route.ts:7`) |
| `ProposalOwnerActions.tsx:72,99` | ویرایش/پس‌گرفتن پیشنهاد | `PATCH` + `DELETE /api/proposals/[id]` (`src/app/api/proposals/[id]/route.ts:50,116`) |
| `ProposalActions.tsx:27` | قبول/رد پیشنهاد | `POST /api/proposals/[id]/accept\|reject` |
| `NewProjectForm.tsx:108` ،`NewContestForm.tsx:48` ،`NewServiceForm.tsx:51` | ایجاد پروژه/مسابقه/خدمت | `POST /api/projects` ،`POST /api/contests` ،`POST /api/services` |
| `ProposalForm.tsx:51` ،`ReviewForm.tsx:87` ،`DisputeForm.tsx:30` | پیشنهاد/امتیاز/اختلاف | `POST /api/projects/[id]/proposals\|reviews\|disputes` |
| `WorkspaceClient.tsx:78,99,122` | پیام/تحویل/بررسی تحویل | `POST /api/projects/[id]/messages\|deliveries\|deliveries/review` |
| `ContestClient.tsx:39,63` | ارسال اثر/انتخاب برنده | `POST /api/contests/[id]/submissions\|winner` |
| `InviteFreelancerDialog.tsx:61` ،`InvitationList.tsx:39` ،`PrivateProjectInviteBanner.tsx:22` | دعوت/پاسخ به دعوت | `POST /api/projects/[id]/invite`؛ `POST /api/invitations/[id]/accept\|reject` |
| `AdminClient.tsx:45,65,85` | پنل مدیر | `GET /api/admin/overview`؛ `POST /api/admin/users/[id]/block`؛ `POST /api/admin/disputes/[id]/resolve` |
| `auth/login/page.tsx:37,50` ،`auth/signup/page.tsx:36` ،`auth/forgot/page.tsx:22,50` | ورود/ثبت‌نام/فراموشی | `GET /api/auth/google/config`؛ `POST /api/auth/login\|register`؛ `POST /api/auth/forgot/request\|reset` |
| `HeaderNav.tsx:36` ،`LogoutButton.tsx:10` ،`GoogleLinkButton.tsx:30` | خروج/قطع گوگل | `POST /api/auth/logout`؛ `POST /api/auth/google/unlink` |

روت‌های API بدون فراخواننده فرانت‌اند (عمدتاً خواندن سرورساید در صفحات یا رزرو آینده): `GET /api/auth/me` (یافته F15)، `GET /api/freelancers/search`، `GET /api/uploads/[id]`، `GET /api/projects` (صفحه `/projects` مستقیم از D1 می‌خواند)، `POST /api/seed` (محافظت‌شده با `ALLOW_SEED=1` — `src/app/api/seed/route.ts:18-21`).

## ۴. تایید حذف تماس درون‌برنامه‌ای در فرانت‌اند — کامل است

- grep `تماس درون` در کل `src/` = **صفر**؛ grep `WebRTC|webrtc` = **صفر**.
- همه ارجاع‌های باقی‌مانده به «تماس» یا «تماس مستقیم» (`tel:`) هستند یا «تماس تلفنی» — ۷ مورد `تماس مستقیم`، از جمله `src/components/DirectContact.tsx` (کارت `tel:` با تبدیل `09…` به `tel:+98…` — `DirectContact.tsx:13-19`) و متن‌های صفحه مقایسه (`src/app/compare/projeazad-vs-ponisha/page.tsx:48-51,175-180,271,356-358`: «چت داخل سایت + تماس تلفنی — شماره موبایل نمایش داده می‌شود») که با مدل v2.0 سازگارند.
- گیت تماس درست است: در جزئیات پروژه فقط پس از توافق و فقط برای دو طرف (`src/app/projects/[id]/page.tsx:119-129` + کامنت صریح در همان‌جا)؛ در پروفایل فریلنسر فقط کاربر واردشده شماره می‌بیند و مهمان به لاگین فرستاده می‌شود (`DirectContact.tsx:26-48`)؛ لیست‌ها هرگز موبایل برنمی‌گردانند.

## ۵. تایید رفع شکاف‌های UI ممیزی ۴ دسامبر (همه بسته شده‌اند)

| شکاف ۴ دسامبر | وضعیت اکنون |
|---|---|
| نمایش شماره تلفن (`tel:`) | **بسته** — `DirectContact` در ۳ صفحه (پروفایل، جزئیات پروژه پس از توافق، میزکار) |
| ویرایش پروژه فقط API داشت | **بسته** — `/projects/[id]/edit` + `ProjectEditForm` + PATCH |
| ویرایش/پس‌گرفتن پیشنهاد نبود | **بسته** — `ProposalOwnerActions` در داشبورد (`dashboard/page.tsx:337`) + PATCH/DELETE |
| ایجاد خدمت نبود | **بسته** — `/services/new` + `NewServiceForm` + `POST /api/services` |
| ایجاد مسابقه بدون UI و با لینک اشتباه | **بسته** — `/contests/new` + `NewContestForm`؛ دکمه در `contests/page.tsx:76` به `/contests/new` می‌رود |
| ثبت اختلاف فقط API داشت | **بسته** — `DisputeForm` در `WorkspaceClient.tsx:340` (با شرط `canFileDispute`) |
| ثبت امتیاز فقط API داشت | **بسته** — `ReviewForm` در `WorkspaceClient.tsx:317` |
| ویرایش پروفایل | **بسته** — `/profile/edit` + `ProfileEditForm` |

## ۶. وضعیت زنده صفحات (GET، فقط‌خواندنی)

دور اول (۰۲:۳۵ تهران) و تکرارها — نوسان دیده شد (یافته F3). وضعیت‌های پایدار:

| URL | وضعیت | توضیح |
|---|---|---|
| `/` ،`/projects` ،`/freelancers` ،`/about` ،`/help` ،`/terms` ،`/privacy` ،`/pro` ،`/compare/projeazad-vs-ponisha` ،`/ponisha-alternative` ،`/sitemap.xml` ،`/robots.txt` | ۲۰۰ | پایدار در همه دورها |
| `/contests` ،`/services` ،`/categories` | ۵۰۳ → ۲۰۰ | دور اول ۵۰۳، تکرار ۲۰۰ |
| `/freelancers/user-fl-2` | ۲۰۰ | پروفایل نمونه زنده است |
| `/projects/nonexistent` ،`/contests/abc` ،`/services/abc` ،`/categories/bad-slug` | ۴۰۴ | رفتار درست برای شناسه ناموجود |
| `/new-project` ،`/admin` ،`/contests/new` | ۳۰۷ → `/auth/login` | ریدایرکت درست برای مهمان |
| `/dashboard` ،`/profile/edit` ،`/messages` ،`/services/new` ،`/auth/login` | ۲۰۰ / ۳۰۷ / ۵۰۰ / ۵۰۳ متغیر | **ناپایدار — یافته F3** |
| `/sitemap.xml` | ۲۰۰، ۲۵ URL | همه ورودی‌ها صفحه موجود‌اند؛ هیچ ۴۰۴ در سایت‌مپ نیست |

نکته: دکمه ورود با گوگل در صفحه لاگین فقط وقتی رندر می‌شود که `/api/auth/google/config` بگوید پیکربندی شده (`src/app/auth/login/page.tsx:86-89`)؛ در HTML زنده صفحه لاگین هیچ «google» نیست، یعنی گوگل روی دیپلویمنت زنده پیکربندی نشده و دکمه به‌درستی پنهان است (تصمیم بک‌اند/پیکربندی، نه باگ فرانت‌اند).

## ۷. موارد تاییدشده بدون مشکل

- همه صفحات داده واقعی از D1 می‌خوانند (`getDb()` در ۱۹ صفحه؛ بقیه صفحات متنی/فرم/ریدایرکت‌اند).
- فیلتر و مرتب‌سازی در `/projects` (دسته، بودجه حداقلی، جدیدترین/بودجه)، `/freelancers` (امتیاز حداقلی، دسته، امتیاز/پروژه موفق)، `/services` (دسته، جدیدترین/ارزان‌ترین/گران‌ترین) وصل‌اند؛ جست‌وجوی هیرو به `/{projects|freelancers|services}?q=` می‌رود (`HeroSearchForm.tsx:13-17`).
- سقف ۳ دور اصلاح در UI اعمال می‌شود (`WorkspaceClient.tsx:215,268`)؛ انتخاب برنده مسابقه وصل است؛ دعوت به پروژه خصوصی و بنر دعوت وصل‌اند.
- احراز هویت موبایل‌محور است: لاگین «۰۹۱۲۳۴۵۶۷۸۹ یا نام کاربری» (`login/page.tsx:113`)، ثبت‌نام موبایل + نام کاربری + نقش (`signup/page.tsx:17,39,104-109,159-166`)؛ هیچ فیلد ایمیلی نیست.
- `robots.ts` مسیرهای `/admin`، `/dashboard`، `/messages`، `/workspace`، `/auth` را می‌بندد.
- صفحه `/pro` صادقانه «به‌زودی» است و قیمت/پلنی را وعده نمی‌دهد (`src/app/pro/page.tsx:6,15`).
- تنها `TODO` در `src` مربوط به SMS در `src/lib/sms.ts:54` است (خارج از محدوده فرانت‌اند، ولی به یافته F9 مرتبط است).

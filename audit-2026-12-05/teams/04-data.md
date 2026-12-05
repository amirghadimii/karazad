# ممیزی لایه داده (Data) — پروژه‌آزاد — 2026-12-05

> **تیم:** 04-data (مهندس داده) — گزارش به هماهنگ‌کننده
> **HEAD بررسی‌شده:** `a8cc4a4f7883fa96306aa5758b0798d4952375a5` (مطابق انتظار؛ پیام: «Remove remaining spaced in-app calling line on compare page» — 2026-12-04T22:52:22Z)
> **روش:** خواندن مستقیم کد ریپو (clone در `/tmp`، فقط خواندن؛ هیچ تغییری در کد، گیت‌هاب یا داده زنده انجام نشد) + GETهای فقط-خواندنی روی دیپلوی زنده. هر ادعا مدرک `فایل:خط` دارد. شماره خط‌ها از HEAD فوق است.
> **مستندات مبنا:** `master-prompt.md` (مدل داده §8)، `features-flow.md`، `security-perf-pwa-plan.md` (S2.4)، `phases-tasks.md`، ممیزی 2026-12-04.

## ۱. موجودی جدول‌ها — ۱۸ جدول (قبلاً ۱۴ جدول بود)

اسکیما (`src/db/schema.ts`) اکنون **۱۸ جدول** دارد؛ مایگریشن 0000 فقط **۱۴ جدول** می‌سازد. ۴ جدولِ اضافه‌شده بعداً عبارت‌اند از: `password_resets` (مایگریشن 0001 دارد)، `rate_limits`، `uploads`، `upload_chunks` (**هیچ مایگریشنی ندارند** — یافته D-01).

| جدول | ستون‌های کلیدی | چه کدی می‌خواند | چه کدی می‌نویسد | وضعیت |
|---|---|---|---|---|
| `users` | id, name, email (NULLable), username (unique), google_sub (unique), **mobile (بدون unique)**, password_hash, role, is_blocked, session_version, avatar, title, bio, city, skills (JSON text), rating_avg, rating_count, **completed_projects**, created_at, **deleted_at** | همه صفحات و APIها | register، seed، PATCH /api/profile، reviews (rating)، forgot/reset (sessionVersion)، admin block | فعال |
| `categories` | id, name, slug (unique), icon, description | همه لیست‌ها | **فقط seed** — هیچ API ادمین برای افزودن/ویرایش دسته نیست | فقط-خواندنی در عمل |
| `projects` | id, employer_id, title, slug (unique), category_id, description, budget_min/max, budget_type, deadline, skills (JSON text), status, revision_count, is_private, invited_freelancer_id, created_at, **deleted_at** | queryProjectsPage، صفحات پروژه/خانه/دسته | POST/PATCH /api/projects، seed، accept (status)، services order (ساخت پروژه خصوصی) | فعال |
| `proposals` | id, project_id, freelancer_id, amount, duration_days, message, status (pending/accepted/rejected/withdrawn), created_at | صفحه پیشنهادها، داشبورد، جزئیات پروژه (count) | POST proposals، accept/reject، PATCH (ویرایش/پس‌گرفتن) | فعال |
| `agreements` | id, project_id, employer_id, freelancer_id, agreed_amount, status, created_at, completed_at | میزکار، پیام‌ها، داشبورد، project-auth | accept proposal، service order | فعال — **بدون unique روی project_id** (یافته D-09) |
| `messages` | id, project_id, sender_id, body, attachment_url, created_at | میزکار، صندوق پیام، GET messages | POST messages | فعال — **ستون is_read ندارد** (یافته D-07) |
| `deliveries` | id, project_id, freelancer_id, file_url, note, status, created_at | میزکار | POST deliveries، review | فعال |
| `reviews` | id, project_id, reviewer_id, reviewee_id, rating 1–5, comment, created_at | پروفایل فریلنسر | POST reviews | فعال |
| `disputes` | id, project_id, opened_by_id, reason, evidence, status, resolution, admin_note, resolved_by_id, created_at, resolved_at | پنل مدیر، seed | POST disputes، admin resolve | فعال |
| `notifications` | id, user_id, title, body, link, **is_read**، created_at | داشبورد | proposal/invite/accept/reject/resolve | فعال — **is_read مرده** (یافته D-06) |
| `contests` | id, employer_id, title, category_id, description, prize_amount, deadline, status, winner_submission_id, created_at | لیست/جزئیات مسابقه | POST contests، winner، seed | فعال |
| `contest_submissions` | id, contest_id, freelancer_id, title, description, file_url, created_at | جزئیات مسابقه | POST submissions | فعال |
| `services` | id, freelancer_id, title, category_id, description, price, delivery_days, created_at | فروشگاه خدمات، پروفایل (**به‌جای نمونه‌کار**)، خانه | POST services، seed | فعال |
| `invitations` | id, employer_id, freelancer_id, project_id, message, status, created_at | داشبورد، جزئیات پروژه | POST projects (خصوصی)، POST invite، accept/reject | فعال |
| `rate_limits` | key (PK), count, reset_at | lib/rate-limit (همه احراز هویت و اکشن‌ها) | lib/rate-limit | فعال — **بدون مایگریشن** (یافته D-01) |
| `password_resets` | id, mobile, code_hash, attempts, expires_at (epoch ms)، used_at, created_at | forgot request/reset | forgot request/reset | فعال — مایگریشن 0001 دارد |
| `uploads` | id, user_id, filename, mime_type, size, created_at | GET /api/uploads/[id] | POST /api/upload | فعال — **بدون مایگریشن** (یافته D-01) |
| `upload_chunks` | id, upload_id, chunk_index, data (base64 text) | GET /api/uploads/[id] | POST /api/upload | فعال — **بدون مایگریشن، بدون پاک‌سازی** (یافته D-08) |

**جدول پول صفر است** — هیچ جدول payment/wallet/escrow در اسکیما نیست؛ با مدل v2.0 (بدون پول بین کاربران) سازگار است. (مدل قدیمی master-prompt §8 هنوز «Contract / Escrow» را فهرست می‌کند — `master-prompt.md:119` — ولی در اسکیما پیاده نشده؛ این واگرایی سند/کد است، نه باگ.)

**جدول/مدل غایب:** هیچ جدول `portfolios` وجود ندارد. تب «نمونه‌کارها» در پروفایل، خدمات فریلنسر را رندر می‌کند (یافته D-10).

---

## ۲. جدول یافته‌ها

ستون‌ها طبق قالب خواسته‌شده: فیچر | وعده سند (فایل:خط) | مدرک کد (فایل:خط یا ABSENT) | مدرک زنده (URL + وضعیت) | شدت.

### D-01 — مایگریشن‌ها با دیتابیس زنده و اسکیما هم‌خوان نیستند (بحرانی‌ترین یافته داده)

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| مهاجرت‌پذیری دیتابیس (تازه‌سازی محیط از روی مایگریشن‌ها) | — (فرض بنیادین: `drizzle/migrations/` منبع حقیقت اسکیماست) | **سه واگرایی هم‌زمان:** (الف) مایگریشن 0002 در `INSERT INTO users_new … SELECT … mobile, session_version … FROM users` (`drizzle/migrations/0002_f6_auth.sql:41-42`) به دو ستونی ارجاع می‌دهد که مایگریشن 0000 هرگز نساخته است — جدول `users` در 0000 (`drizzle/migrations/0000_cloudy_marvel_apes.sql:150-168`) و در `0000_snapshot.json` نه `mobile` دارد نه `session_version`. اجرای تازه 0000→0001→0002 با خطای «no such column» می‌شکند. (ب) سه جدول `rate_limits` (`src/db/schema.ts:186`)، `uploads` (`src/db/schema.ts:210`)، `upload_chunks` (`src/db/schema.ts:219`) **در هیچ مایگریشنی ساخته نمی‌شوند** (grep روی `drizzle/` صفر نتیجه). در عین حال `src/lib/rate-limit.ts:27-77` در هر درخواست احراز هویت از `rate_limits` می‌خواند/می‌نویسد و `src/app/api/upload/route.ts:46,58` در `uploads`/`upload_chunks` درج می‌کند. (ج) ایندکس‌های `idx_projects_status/category_id/created_at` فقط در اسکیما هستند (`src/db/schema.ts:61-63`)؛ در مایگریشن‌ها فقط این ایندکس‌ها وجود دارد: `categories_slug_unique`، `projects_slug_unique`، `users_email_unique` (0000)، `idx_password_resets_mobile` (0001)، `users_username_unique`، `users_google_sub_unique` (0002) | زنده کار می‌کند (لاگین/ثبت‌نام به rate-limit وابسته‌اند و 500 نمی‌دهند؛ `POST /api/auth/me` بدون کوکی → 401 طبق انتظار): پس **دیتابیس زنده با مایگریشن‌های ریپو ساخته نشده** — یا با `drizzle-kit push` یا با ALTER دستی. هیچ راهی از روی ریپو نیست که اسکیمای واقعی D1 زنده را بازسازی کرد | **blocks launch** (برای محیط تازه/بازیابی پس از فاجعه؛ امروز روی دیپلوی فعلی دیده نمی‌شود ولی هر بازسازی محیط از روی ریپو می‌شکند) |

### D-02 — صفحه‌بندی سمت سرور فقط در لیست پروژه‌هاست؛ بقیه لیست‌ها کل جدول را می‌کشند

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| صفحه‌بندی/فیلتر/مرتب‌سازی سمت سرور برای همه لیست‌ها | `security-perf-pwa-plan.md:98-99` (S2.4): «فیلتر/مرتب‌سازی/صفحه‌بندی سمت سرور با SQL (نه فیلتر درون‌حافظه‌ای روی کل جدول)»؛ `phases-tasks.md:76` (T2.5.3) و `phases-tasks.md:192` (F10) | فقط `GET /api/projects` و صفحه `/projects` صفحه‌بندی سروری دارند: `src/lib/projects-query.ts:37-105` (limit قفل‌شده 1 تا 50، پیش‌فرض 12، `count()` + `limit/offset`) و `src/app/api/freelancers/search/route.ts:38` (limit 10). **بقیه بدون limit:** خانه کل جدول پروژه‌ها و کل جدول پیشنهادها را می‌کشد (`src/app/page.tsx:28-31` و `:78`) و شمارش را در JS انجام می‌دهد (`:96-103`)؛ لیست فریلنسرها **همه** کاربران منطبق را می‌کشد و در JS برش می‌زند (`src/app/freelancers/page.tsx:62-86` — `.slice()` در خط 86)؛ خدمات بدون limit (`src/app/services/page.tsx:45`)؛ مسابقات بدون limit (`src/app/contests/page.tsx:47`)؛ لندینگ دسته پروژه‌ها و خدمات را بدون limit می‌کشد (`src/app/categories/[slug]/page.tsx:65` — فقط فریلنسرها limit 6 دارند)؛ صفحه دسته‌ها کل پروژه‌ها/خدمات/فریلنسرها را می‌کشد (`src/app/categories/page.tsx:26-42`)؛ داشبورد همه ردیف‌های کاربر را می‌کشد و در UI به 6 برش می‌زند (`src/app/dashboard/page.tsx:38-90`، برش‌ها `.slice(0, 6)`)؛ `GET /api/admin/overview` همه کاربران + همه پروژه‌ها + همه اختلاف‌ها را در یک JSON برمی‌گرداند (`src/app/api/admin/overview/route.ts:14-46`)؛ صندوق پیام کل جدول `users` را می‌کشد (`src/app/messages/page.tsx:62`)؛ پیام‌های میزکار و GET پیام‌ها بدون limit (`src/app/workspace/[id]/page.tsx:66-77`، `src/app/api/projects/[id]/messages/route.ts:29-33`)؛ پیشنهادهای پروژه بدون limit (`src/app/projects/[id]/proposals/page.tsx:38-52`) | `GET https://karazad.amir-ghadimiiiii.workers.dev/api/projects?limit=2&page=1` → 200، `proj-20, proj-19`؛ `page=2` → 200، `proj-18, proj-17`، `total: 20` — صفحه‌بندی سرور در این یک مسیر زنده درست کار می‌کند. بقیه مسیرها روی 20 پروژه/17 کاربر فعلی سبک‌اند ولی با 1000 ردیفِ تست آشوب، خانه/دسته‌ها/فریلنسرها/ادمین هر بار کل جدول را می‌کشند | **blocks launch** (در مقیاس تست آشوب: 1000 پروژه/1000 کاربر — خانه و ادمین همین حالا چند مگابایت ردیف در هر درخواست می‌کشند؛ S2.4 با «<500ms در 100 پروژه» هیچ‌وقت در 100 پروژه تست نشد) |

### D-03 — ایندکس‌های وعده‌داده‌شده S2.4 در دیتابیس نیستند؛ ستون‌های پر-فیلتر بدون ایندکس‌اند

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| ایندکس D1 روی `projects.status`، `projects.categoryId`، `projects.createdAt` | `security-perf-pwa-plan.md:99` (S2.4) | در اسکیما تعریف شده‌اند (`src/db/schema.ts:61-63`) ولی **در هیچ مایگریشنی نیستند** (فهرست کامل ایندکس‌های مایگریشن در D-01). ستون‌های پر-فیلترِ دیگر هم هیچ ایندکسی ندارند: `users.mobile` (جست‌وجوی لاگین/ثبت‌نام — `src/app/api/auth/login/route.ts:58`، `src/app/api/auth/register/route.ts:88`)، `users.role`/`rating_avg` (مرتب‌سازی لیست فریلنسرها)، `proposals.project_id`/`freelancer_id`، `messages.project_id`، `notifications.user_id`، `invitations.employer_id`/`freelancer_id`، `reviews.reviewee_id`، `services.freelancer_id`/`category_id`، `agreements.project_id`، `upload_chunks.upload_id`. جست‌وجوها `LIKE '%q%'` روی متن‌اند (`src/lib/projects-query.ts:40-44`؛ `src/app/freelancers/page.tsx:52-58` — شامل جست‌وجو روی ستون JSON متنی `skills`) که با هیچ ایندکسی تند نمی‌شود | — (وضعیت ایندکس زنده از بیرون قابل مشاهده نیست؛ مدرک، غیبت در مایگریشن‌هاست) | **blocks launch** (در مقیاس 1000 ردیف؛ لاگین با `mobile` بدون ایندکس روی هر تلاش، اسکن کامل جدول کاربران است) |

### D-04 — یکتایی موبایل فقط در کد تضمین شده، با پنجره مسابقه؛ موبایل‌های تکراری قدیمی لاگین را نامعین می‌کنند

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| یکتایی موبایل/نام کاربری | تصمیم کاربر 2026-12-03: ثبت‌نام فقط-موبایل؛ لاگین با موبایل/نام کاربری (F6) | نام کاربری و google_sub ایندکس یکتا دارند (`drizzle/migrations/0002_f6_auth.sql:50,52`). موبایل **عمداً** ایندکس یکتا ندارد — خود کامنت مایگریشن می‌گوید: «no UNIQUE index is created on mobile on purpose … production may hold duplicates» (`0002_f6_auth.sql:14-17`). ثبت‌نام فقط check-then-insert می‌کند (`src/app/api/auth/register/route.ts:88-98` — 409 در صورت وجود)؛ دو درخواست هم‌زمان می‌توانند هر دو رد شوند/هر دو عبور کنند. لاگین با موبایل `limit(1)` بدون ترتیب می‌گیرد (`src/app/api/auth/login/route.ts:58-64`) — اگر دو حساب با یک موبایل وجود داشته باشد، حساب برگشتی نامعین است و کاربر ممکن است وارد حساب دیگری شود | — (بدون حساب واقعی قابل تست نیست) | **blocks launch** (امنیت/هویت؛ یکتایی شناسه ورود باید در سطح دیتابیس باشد، نه فقط کد) |

### D-05 — هیچ کلید خارجی در کل اسکیما نیست؛ ارجاع‌های یتیم ممکن‌اند

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| یکپارچگی ارجاعی بین جدول‌ها | `master-prompt.md:116-123` (مدل داده: project/employer، proposal/project، review/project و…) | `references(` در کل `src/db/` و `drizzle/` **صفر** مورد است. همه `*_id`ها متن آزادند. همچنین `categoryId` پیش‌فرض بدون اعتبارسنجی پذیرفته می‌شود: `POST /api/projects` پیش‌فرض `"cat-dev"` (`src/app/api/projects/route.ts:113`) و `POST /api/contests` پیش‌فرض `"cat-design"` (`src/app/api/contests/route.ts:44`) بدون بررسی وجود دسته — فقط `POST /api/services` دسته را بررسی می‌کند (`src/app/api/services/route.ts:68-77`). هیچ مسیر حذف کاربر/پروژه/دسته نیست، پس یتیم‌سازی امروز بیشتر از طریق seed/دست‌کاری مستقیم D1 ممکن است تا از UI | — | nice-to-have (تا وقتی حذف از UI نیست، ریسک پایین؛ ولی هر ابزار ادمین آینده یا seed دستی می‌تواند یتیم بسازد) |

### D-06 — ستون `deleted_at` مرده است؛ حذف نرم وجود خارجی ندارد و فیلتر آن ناسازگار است

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| حذف نرم (soft delete) پروژه و کاربر | `master-prompt.md:125`: «قوانین داده: حذف نرم (deleted_at) برای پروژه و کاربر» | ستون هست (`src/db/schema.ts:28` برای users، `:58` برای projects) و **هیچ کدی هرگز آن را نمی‌نویسد**: هیچ `.set({ deletedAt … })` و هیچ endpoint حذفی در کل `src` نیست (تنها `.delete(` در کد، حذف کوکی نشست و پاک‌سازی کدهای بازیابی رمز است). فیلتر خواندن هم ناسازگار است: `queryProjectsPage`، خانه، دسته‌ها، لیست فریلنسرها و admin overview `deletedAt IS NULL` را چک می‌کنند، ولی لیست خدمات (`src/app/services/page.tsx:45-72` — حتی فروشنده مسدود/حذف‌شده را فیلتر نمی‌کند)، لیست مسابقات، خدمات لندینگ دسته، صندوق پیام و پیشنهادهای پروژه هیچ فیلتری ندارند | — | nice-to-have (امروز چون حذف از UI نیست، داده‌ای حذف نمی‌شود؛ ولی «حذف نرم» به‌عنوان یک قانون داده، پیاده نشده است — اگر مسدودسازی (is_blocked) جای حذف است، سند باید همین را بگوید) |

### D-07 — اعلان‌ها هیچ‌وقت «خوانده‌شده» نمی‌شوند و انباشته می‌شوند؛ «خوانده‌نشده» صندوق پیام جعلی است

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| اعلان خوانده‌شده/خوانده‌نشده + صندوق پیام | `features-flow.md` (جریان اعلان) | `notifications.is_read` فقط با مقدار 0 درج می‌شود (8 نقطه درج: accept، projects، proposals، invite، reject، accept/…، resolve) و **هیچ‌جا به 1 به‌روز نمی‌شود و هیچ‌جا فیلتر نمی‌شود** — grep روی `isRead` فقط تعریف ستون (`src/db/schema.ts:138`) و درج‌های 0 را نشان می‌دهد. داشبورد همه اعلان‌های کاربر را بدون limit می‌کشد (`src/app/dashboard/page.tsx:76-79`) و فقط 6 تای اول را نشان می‌دهد. جدول `messages` اصلاً ستون is_read ندارد؛ «تعداد خوانده‌نشده» صندوق پیام، شمارش **همه** پیام‌های طرف مقابل از اول تاریخ است (`src/app/messages/page.tsx:88-90`: `projMsgs.filter(m => m.senderId !== user.id).length`) — عددی که هیچ‌وقت صفر نمی‌شود | — | nice-to-have (UX/داده؛ رشد نامحدود اعلان‌ها داشبورد را سنگین می‌کند — زیرمجموعه D-02) |

### D-08 — آپلودها در D1 به‌صورت base64 ذخیره می‌شوند، بدون تراکنش و بدون پاک‌سازی

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| ذخیره فایل پیوست/آواتار | `master-prompt.md:144`: «فایل: ذخیره محلی در MVP، S3 در فاز بعد» | فایل‌ها تکه‌تکه base64 در `upload_chunks` ذخیره می‌شوند (`src/app/api/upload/route.ts:52-66`، تکه 384KB خام → ~512KB base64؛ سقف 5MB در `src/lib/upload.ts:1`). در کل `src` هیچ `batch(` یا `transaction(` نیست — حلقه درج تکه‌ها تراکنش ندارد: خطا وسط حلقه، ردیف `uploads` + تکه‌های ناقصِ یتیم می‌سازد. هیچ کدی `uploads`/`upload_chunks` را حذف نمی‌کند (هیچ `.delete(` روی این جدول‌ها نیست) و هیچ انقضایی نیست — هر آپلود برای همیشه در D1 می‌ماند و در کووتای D1 حساب می‌شود. بازیابی تکه‌ها `ORDER BY chunk_index` درست انجام می‌شود (`src/app/api/uploads/[id]/route.ts:28-32`) | — (بدون حساب، آپلود تست نشد) | nice-to-have (برای لانچ با حجم کم؛ ولی در مقیاس، D1 جای فایل نیست و یتیم‌ها انباشته می‌شوند) |

### D-09 — قبول پیشنهاد دوم، توافق دوم می‌سازد (بدون گارد وضعیت و بدون تراکنش)

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| یک توافق فعال برای هر پروژه | `features-flow.md:47` + `phases-tasks.md:68` (T2.4.2): یک پیشنهاد فعال برای هر فریلنسر در هر پروژه | قبول پیشنهاد **نه وضعیت پروژه را چک می‌کند، نه وضعیت پیشنهاد را، نه توافق موجود را**: `src/app/api/proposals/[id]/accept/route.ts` مستقیم `proposals → accepted` می‌کند، بقیه پیشنهادها را `rejected` می‌کند، پروژه را `in_progress` می‌کند و یک `agreements` جدید درج می‌کند — بدون `unique` روی `agreements.project_id` و بدون تراکنش (5 نوشته متوالی، `batch/` صفر در کل `src`). قبول دوباره یک پیشنهاد دیگر روی همان پروژه در حال انجام، توافق فعال دوم می‌سازد. (قانون «یک پیشنهاد فعال» برای *ارسال* پیشنهاد در کد چک می‌شود — `src/app/api/projects/[id]/proposals/route.ts:57-73`، 409 — ولی آن هم check-then-insert بدون ایندکس یکتاست و پنجره مسابقه دارد؛ و پس از `withdrawn` شدن، پیشنهاد تازه مجاز است چون فقط `status = pending` چک می‌شود) | — | **blocks launch** (یکپارچگی داده هسته: دو توافق فعال برای یک پروژه یعنی دو میزکار/دو تسویه موازی) |

### D-10 — «نمونه‌کارها» جدول ندارد و با خدمات جایگزین شده؛ چند داده نمایشی در UI هاردکد شده‌اند

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| پروفایل عمومی: نمونه‌کارها + آمار واقعی | `master-prompt.md:39`: «هر کاربر یک پروفایل عمومی دارد: نام، عنوان شغلی، مهارت‌ها، امتیاز میانگین، تعداد پروژه موفق، نمونه‌کارها»؛ `master-prompt.md:25`: «داده‌های نمایشی، ساختگی و مشخصاً نمونه هستند»؛ `master-prompt.md:12x`: «بدون ادعای دروغ درباره تعداد کاربر یا پروژه» (§12) | **الف)** تب «نمونه‌کارها» همان لیست خدمات است: `src/components/FreelancerProfileClient.tsx:60-62` (برچسب تب با `services.length`) و `:79-107` (رندر کارت خدمت با قیمت) — هیچ جدول/فیلد نمونه‌کار (تصویر، لینک، توضیح) نیست و فریلنسری که خدمت ثبت نکرده، «نمونه‌کاری ثبت نشده است» می‌بیند هرچند پروژه تکمیل‌شده داشته باشد. **ب)** سطح مهارت جعلی است: `{idx < 2 ? "تخصصی" : "پیشرفته"}` (`FreelancerProfileClient.tsx:143`) — دو مهارت اول همیشه «تخصصی» و بقیه «پیشرفته»‌اند، بدون هیچ ستون سطح. **ج)** «سابقه همکاری با سهراب کریمی» برای **همه** فریلنسرها هاردکد شده (`src/app/page.tsx:387`، `src/app/freelancers/page.tsx:222`). **د)** «میانگین پاسخ: کمتر از ۲ ساعت» برای همه پروفایل‌ها هاردکد شده (`src/app/freelancers/[id]/page.tsx:137,180`) — هیچ ستونی برای زمان پاسخ نیست. **هـ)** `completed_projects` **هیچ‌وقت** جز در seed به‌روز نمی‌شود (grep: تنها نوشته‌ها در `src/app/api/seed/route.ts` است) — فریلنسر واقعی همیشه 0 می‌ماند و فریلنسر seed همیشه عدد جعلی (24، 19، 21…) را نشان می‌دهد؛ این ستون در مرتب‌سازی «بیشترین پروژه موفق» هم استفاده می‌شود (`src/app/freelancers/page.tsx:78-80`) | خانه زنده نام «مریم حسینی» (فریلنسر seed با `user-fl-2`) را به‌عنوان نمونه برجسته نشان می‌دهد؛ همه 20 پروژه زنده متعلق به یک کارفرمای seed (`user-employer-1`، «سهراب کریمی»)‌اند — یعنی «سابقه همکاری با سهراب کریمی» امروز به‌طور اتفاقی برای seedها درست است ولی برای کاربر واقعی دروغ است | **blocks launch** (بخش هـ و ب/ج/د: آمار و ادعاهای نمایشیِ جعلی روی پروفایل عمومی؛ بخش الف: nice-to-have اگر نمونه‌کار = خدمات تعریف شود، وگرنه blocks launch) |

### D-11 — امتیاز seed با اولین نظر واقعی پاک می‌شود (باز-محاسبه درست، داده seed ناسازگار)

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| امتیاز میانگین فقط از نظرات پروژه‌های تکمیل‌شده | `master-prompt.md:125`: «امتیاز میانگین فقط از نظرات پروژه‌های تکمیل‌شده محاسبه می‌شود» | باز-محاسبه درست پیاده شده: `src/app/api/projects/[id]/reviews/route.ts:83-101` همه نظرهای `reviewee` روی پروژه‌های `completed` را می‌خواند و `rating_avg`/`rating_count` را بازنویسی می‌کند. ولی seed برای 14 فریلنسر `rating_avg` تا 5.0 و `rating_count` تا 18 درج می‌کند (`src/app/api/seed/route.ts:40-53`) **بدون حتی یک ردیف `reviews`** — پس با اولین نظر واقعی، شمارش به 1 و میانگین به همان یک نظر سقوط می‌کند و تاریخچه نمایشی ناپدید می‌شود. همچنین `completed_projects` در این باز-محاسبه اصلاً لمس نمی‌شود (D-10هـ) | پروفایل‌های زنده امروز امتیازهای seed (مثلاً 5.0 با 18 نظر) را نشان می‌دهند در حالی که جدول `reviews` برای آن‌ها خالی است | nice-to-have (اگر seedها پیش از لانچ پاک شوند، خودبه‌خود حل می‌شود؛ اگر بمانند، اولین نظر واقعی «افت» ناگهانی امتیاز را نشان می‌دهد) |

### D-12 — Seed قفل است ولی داده نمایشیِ آن هنوز ۱۰۰٪ داده زنده است

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| قفل seed + داده نمایشی مشخصاً نمونه | `master-prompt.md:25`؛ ممیزی 2026-12-04: «داده زنده واقعی است: 12 پروژه» (آن زمان) | قفل سر جایش است: `if (process.env.ALLOW_SEED !== "1") return 404` (`src/app/api/seed/route.ts:17-21`). محتوای seed: 8 دسته، 17 کاربر (ادمین + کارفرما + فریلنسر + 14 فریلنسر «واقع‌گرایانه»)، 20 پروژه، 1 توافق، 1 اختلاف، 4 مسابقه، 4 خدمت (`route.ts:40-53, 193, 235, 249` و شمارش خروجی). عنوان‌های داخل کد seed هنوز «پروژه نمونه شماره N» / «مسابقه طراحی شماره N» / «خدمت آماده شماره N»‌اند (`:193, :235, :249`) و رمزهای شناخته‌شده `[SEED-PASSWORD-1 — see seed/route.ts:90]` / `[SEED-PASSWORD-2 — see seed/route.ts:91]` و ایمیل‌های جعلی `user-fl-N@projeazad.ir` و موبایل‌های `09120000001…` در کد هستند. حالت `force` دو بار نوشته شده و بلوک دوم دست‌نیافتنی است (بازگشت زودهنگام در بلوک اول) | `POST https://karazad.amir-ghadimiiiii.workers.dev/api/seed` → **404** (قفل زنده تایید شد). `GET /api/projects?limit=50` → 200، `total: 20`؛ همه اسلاگ‌ها `sample-project-N` و همه `employerId = user-employer-1` با `createdAt = 2026-12-02T12:02:51Z` — یعنی هر 20 پروژه زنده از seed دسامبر 2 هستند (عنوان‌ها در دیتابیس واقع‌گرایانه شده‌اند، برخلاف متن فعلی کد seed). `GET /` → 19× «پروژه‌آزاد»، 0× «کارآزاد» (تغییر نام زنده است) | **blocks launch** (نه به‌خاطر قفل — قفل سالم است — بلکه چون داده نمایشی seed هنوز تنها محتوای سایت است و آمار/امتیازهای جعلی آن عمومی‌اند؛ پیش از لانچ باید تصمیم گرفته شود: پاک‌سازی seed یا جایگزینی با داده واقعی) |

### D-13 — ناسازگاری‌های کوچک‌تر داده (خلاصه)

| فیچر | وعده سند | مدرک کد | مدرک زنده | شدت |
|---|---|---|---|---|
| فیلتر وضعیت در لیست پروژه‌ها | S2.4 | `src/lib/projects-query.ts` فیلتر `status` دارد ولی صفحه `/projects` چیپ دسته را نشان می‌دهد و شمارش «پروژه باز» در خانه روی همه وضعیت‌ها حساب می‌شود (`src/app/page.tsx:28-31` — بدون فیلتر `status = open`؛ برچسب «N پروژه باز» با شمارش واقعی پروژه‌های باز نمی‌خواند) | — | nice-to-have |
| نوع داده تاریخ | — | `created_at`/`deadline` متن ISO و `password_resets.expires_at` عدد epoch-ms است (`src/db/schema.ts:200-203`) — دو قرارداد متفاوت در یک اسکیما؛ `deadline` متنی با مرتب‌سازی رشته‌ای `asc(deadline)` در `projects-query.ts` کار می‌کند فقط چون ISO است | — | nice-to-have |
| `skills` به‌صورت JSON متنی | `master-prompt.md:116` (`skills[]`) | ذخیره JSON در ستون text در همه‌جا (`users.skills`، `projects.skills`)؛ خواندن با try/catch و fallback `[]` در ده‌ها نقطه؛ جست‌وجوی مهارت با `LIKE` روی JSON خام | — | nice-to-have (کار می‌کند؛ ولی جست‌وجوی مهارت دقیق نیست و اعتبارسنجی JSON در نوشتن نیست) |
| `contests` بدون بررسی دسته/نقش/مهلت | — | `POST /api/contests` نه نقش کاربر را چک می‌کند، نه وجود `categoryId` را، نه آینده‌بودن `deadline` را (`src/app/api/contests/route.ts:19-51`) — برخلاف `POST /api/services` که هر سه را (جز مهلت) چک می‌کند؛ و rate-limit هم ندارد | — | nice-to-have |
| صفحات عمومی `force-dynamic` | `security-perf-pwa-plan.md:99`: «صفحه‌های عمومی با `revalidate` کوتاه به‌جای force-dynamic کامل» | همه صفحات لیست `export const dynamic = "force-dynamic"` دارند (خانه، فریلنسرها، خدمات، مسابقات، دسته‌ها، داشبورد) — یعنی هر بازدید، همه کوئری‌های D-02 را از نو اجرا می‌کند؛ هیچ کشی نیست | — | nice-to-have (زیرمجموعه D-02؛ با صفحه‌بندی سرور، اثرش کم می‌شود) |

---

## ۳. نکته تست آشوب (chaos-test seed) — آنچه بازبین باید بداند

**وضعیت مشاهده‌شده در زمان ممیزی (2026-12-05 حدود 02:45–02:55 تهران):**

- `GET /api/projects` زنده **`total: 20`** برمی‌گرداند — همه 20 ردیف، seed روز 2026-12-02 با `createdAt = 2026-12-02T12:02:51Z` و یک کارفرما (`user-employer-1`). **هیچ اثری از 1000 پروژه/1000 کاربر تست آشوب در این لحظه دیده نمی‌شود.** یعنی یا اجرای seed آشوب هنوز درج نکرده، یا به دیتابیس/محیط دیگری می‌رود، یا شکست خورده است. بازبین باید پیش از هر قضاوتی درباره شمارش‌ها، از مجری تست آشوب بپرسد seed دقیقاً کجا و چه زمانی درج شده است.
- **هر شمارش زنده در حال حاضر یک عکس لحظه‌ایِ متحرک است و نمی‌تواند مبنا (baseline) باشد** — اگر seed آشوب وسط ممیزی درج شود، `total`، شمارش فریلنسرها، زمان پاسخ خانه و حجم JSON ادمین همه عوض می‌شوند. هیچ عدد زنده‌ای در این گزارش نباید به‌عنوان «وضعیت فعلی محصول» نقل شود، مگر `total: 20` در ساعت ذکرشده.
- یک مشاهده گذرا: `GET /freelancers` در یک تلاش **`Internal Server Error`** (بدنه 21 بایتی) برگرداند و تلاش بلافاصله بعدی **200 با 131KB** داد. علت تشخیص داده نشد (ممکن است فعالیت هم‌زمان seed آشوب روی D1 باشد) — به‌عنوان ناپایداری مشاهده‌شده ثبت می‌شود، نه به‌عنوان باگ قطعی.
- پیامد مستقیم برای D-02: اگر 1000 پروژه درج شوند، خانه (`src/app/page.tsx:28-31,78`)، دسته‌ها، فریلنسرها و `GET /api/admin/overview` در هر درخواست کل جدول‌ها را می‌کشند — تست آشوب دقیقاً همان نقطه‌ای را فشار می‌دهد که S2.4 را نقض می‌کند. پیشنهاد: بعد از seed آشوب، زمان پاسخ خانه و `/api/admin/overview` اندازه‌گیری شود (معیار S2.4: زیر 500ms).

## ۴. جمع‌بندی اولویت‌ها (داده)

1. **D-01 — واگرایی مایگریشن/اسکیما/زنده:** مایگریشن‌ها را با اسکیمای واقعی D1 هم‌گام کنید (مایگریشن گمشده برای `rate_limits`/`uploads`/`upload_chunks` + ایندکس‌های projects + ستون‌های `mobile`/`session_version` در 0000). تا وقتی این درست نشود، هیچ محیط تازه‌ای قابل ساخت نیست.
2. **D-02 + D-03 — صفحه‌بندی سرور + ایندکس:** همه لیست‌های عمومی را مثل `queryProjectsPage` به `count + limit/offset` ببرید و ایندکس‌های S2.4 (به‌علاوه `users.mobile` و `*_id`های پر-فیلتر) را واقعاً به D1 اضافه کنید؛ بعد در 100 پروژه (و بعد با داده آشوب در 1000 پروژه) زمان‌بندی کنید.
3. **D-09 — گارد قبول پیشنهاد:** پیش از درج توافق، `project.status = open` و `proposal.status = pending` و نبود توافق فعال را چک کنید و `UNIQUE(project_id)` روی `agreements` بگذارید؛ نوشته‌های چندگانه را با `batch` اتمی کنید.
4. **D-04 — یکتایی موبایل:** پس از پاک‌سازی موبایل‌های تکراری احتمالی در D1 زنده، ایندکس یکتا روی `mobile` بگذارید (کامنت 0002 دلیل تعویق را توضیح داده؛ تعویق نباید دائمی شود).
5. **D-10/D-11/D-12 — داده نمایشی:** تصمیم لانچ: یا seed را کامل پاک کنید (با باز-محاسبه امتیازها)، یا نمونه‌کار واقعی (جدول جدا) و `completed_projects` واقعی (باز-محاسبه از `agreements` تکمیل‌شده) را پیاده کنید و هاردکدهای «سابقه همکاری با سهراب کریمی» / «کمتر از ۲ ساعت» / سطح مهارت را حذف کنید.
6. **D-06/D-07/D-08:** ستون‌های مرده (`deleted_at`، `is_read`) یا پیاده شوند یا از اسکیما حذف شوند؛ برای `uploads` سیاست نگهداری/حذف تعریف شود.

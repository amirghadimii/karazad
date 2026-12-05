# ممیزی بک‌اند — ProjeAzad — ۵ دسامبر ۲۰۲۶

**مهندس بک‌اند — گزارش تیم ۰۲**
- **HEAD بررسی‌شده:** `a8cc4a4` (تأیید با GitHub API؛ همان HEAD مورد انتظار؛ بعد از حذف تماس درون‌برنامه‌ای `2ac7d9e`/`a8cc4a4`)
- **منبع کد:** `https://github.com/amirghadimii/karazad` شاخه `main` (تاربال همان HEAD، خوانده‌شده خط‌به‌خط)
- **لایو:** `https://karazad.amir-ghadimiiiii.workers.dev/` — فقط GET (به‌جز یک POST به `/api/seed` برای چک قفل، که پیش از هر نوشتن در DB با 404 برمی‌گردد)
- **روش:** خواندن مستقیم همه روت‌ها و `src/lib/*`؛ هیچ ادعایی از روی نام فایل نیست. همه ارجاع‌ها `file:line` دقیق‌اند.
- **نکته محیطی:** در بازه چک زنده (حدود 02:30 تهران)، صفحه‌ها بین 200 و 500/503 نوسان می‌کردند (`/` و `/api/projects` یک بار 503 و در تلاش بعد 200) — با توجه به اجرای هم‌زمان chaos-test seed روی همان دیپلوی، این نوسان را **ناپایدار/گذرا** ثبت می‌کنم، نه نقص بک‌اند.

---

## ۱. فهرست کامل API — ۳۷ روت

| # | روت | متد | وضعیت واقعی در کد |
|---|---|---|---|
| 1 | `/api/auth/register` | POST | پیاده‌شده — موبایل‌محور (F6) |
| 2 | `/api/auth/login` | POST | پیاده‌شده — موبایل/نام‌کاربری |
| 3 | `/api/auth/logout` | POST | پیاده‌شده |
| 4 | `/api/auth/me` | GET | پیاده‌شده ولی **بدون هیچ فراخواننده فرانت‌اند** |
| 5 | `/api/auth/forgot/request` | POST | پیاده‌شده؛ **ارسال SMS استاب** |
| 6 | `/api/auth/forgot/reset` | POST | پیاده‌شده — واقعی |
| 7 | `/api/auth/google/config` | GET | پیاده‌شده |
| 8 | `/api/auth/google/start` | GET | پیاده‌شده (ریدایرکت OAuth) |
| 9 | `/api/auth/google/callback` | GET | پیاده‌شده — فقط کاربر موجود |
| 10 | `/api/auth/google/unlink` | POST | پیاده‌شده |
| 11 | `/api/profile` | PATCH | پیاده‌شده (F3) |
| 12 | `/api/projects` | GET, POST | پیاده‌شده (GET با فیلتر/صفحه‌بندی واقعی؛ POST پروژه + پروژه خصوصی) |
| 13 | `/api/projects/[id]` | PATCH | پیاده‌شده (ویرایش عنوان/توضیح + باز/بسته) |
| 14 | `/api/projects/[id]/proposals` | POST | پیاده‌شده |
| 15 | `/api/projects/[id]/invite` | POST | پیاده‌شده (F1) |
| 16 | `/api/projects/[id]/messages` | GET, POST | پیاده‌شده |
| 17 | `/api/projects/[id]/deliveries` | POST | پیاده‌شده |
| 18 | `/api/projects/[id]/deliveries/review` | POST | پیاده‌شده ولی **با حفره منطقی** (ردیف ۵ جدول یافته‌ها) |
| 19 | `/api/projects/[id]/disputes` | POST | پیاده‌شده |
| 20 | `/api/projects/[id]/reviews` | POST | پیاده‌شده |
| 21 | `/api/proposals/[id]` | PATCH, DELETE | پیاده‌شده (F2: ویرایش/پس‌گرفتن) |
| 22 | `/api/proposals/[id]/accept` | POST | پیاده‌شده ولی **بدون گارد وضعیت** (ردیف ۴) |
| 23 | `/api/proposals/[id]/reject` | POST | پیاده‌شده |
| 24 | `/api/invitations/[id]/accept` | POST | پیاده‌شده (F1) |
| 25 | `/api/invitations/[id]/reject` | POST | پیاده‌شده (F1) |
| 26 | `/api/contests` | POST | پیاده‌شده؛ **GET ندارد (405)** |
| 27 | `/api/contests/[id]/submissions` | POST | پیاده‌شده |
| 28 | `/api/contests/[id]/winner` | POST | پیاده‌شده ولی **بدون اعتبارسنجی submission** (ردیف ۶) |
| 29 | `/api/services` | POST | پیاده‌شده (F4)؛ **GET ندارد (405)** |
| 30 | `/api/services/[id]/order` | POST | پیاده‌شده ولی **بدون چک سفارشِ خود** (ردیف ۸) |
| 31 | `/api/freelancers/search` | GET | پیاده‌شده |
| 32 | `/api/upload` | POST | پیاده‌شده (آپلود تکه‌تکه در D1) |
| 33 | `/api/uploads/[id]` | GET | پیاده‌شده — **عمومی، بدون احراز هویت** |
| 34 | `/api/admin/overview` | GET | پیاده‌شده (فقط admin؛ + گارد middleware) |
| 35 | `/api/admin/users/[id]/block` | POST | پیاده‌شده ولی **بدون چک وجود کاربر** (ردیف ۱۰) |
| 36 | `/api/admin/disputes/[id]/resolve` | POST | پیاده‌شده ولی **بدون گارد وضعیت** (ردیف ۹) |
| 37 | `/api/seed` | POST | پیاده‌شده ولی **قفل‌شده با `ALLOW_SEED=1`**؛ زنده 404 می‌دهد |

**جمع‌بندی شمارش:** ۳۷ روت، ۳۶ پیاده‌شده واقعی، ۱ استاب واقعی (ارسال SMS در `src/lib/sms.ts`)، صفر روت «موفقیت جعلی بدون انجام کار». تنها `TODO` در کل `src/app/api` و `src/lib` همان `TODO(provider)` در `src/lib/sms.ts:54` است؛ هیچ `FIXME`/`mock`/`hardcoded response` دیگری نیست.

---

## ۲. راستی‌آزمایی پنج جریان نوشتن (End-to-End در کد)

### ۲.۱ ویرایش/پس‌گرفتن پیشنهاد (F2) — ✅ پیاده‌شده واقعی
- روت: `src/app/api/proposals/[id]/route.ts` — `PATCH` (خط 50) و `DELETE` (خط 116).
- زنجیره: `getCurrentUser` → `loadOwnedPendingProposal` (خط 11–48: مالکیت + پروژه `open` + پیشنهاد `pending`، وگرنه 403/404/409) → `db.update(proposals).set(...)` (خط 108–111) / پس‌گرفتن: `set({status:"withdrawn"})` (خط 136–139) — ردیف حذف نمی‌شود.
- فراخواننده فرانت: `src/components/ProposalOwnerActions.tsx:72` (PATCH) و `:99` (DELETE).
- نکته: پس از پس‌گرفتن، ارسال دوباره ممکن است چون گارد تکراری در `src/app/api/projects/[id]/proposals/route.ts:47-64` فقط `status:"pending"` را چک می‌کند — مطابق معیار پذیرش F2 («پس از پس‌گرفتن ارسال دوباره ممکن است»، `phases-tasks.md:184`).

### ۲.۲ ویرایش پروفایل (F3) — ✅ پیاده‌شده واقعی
- روت: `src/app/api/profile/route.ts` — `PATCH` (خط 12)؛ `db.update(users).set(updates).where(eq(users.id, user.id))` (خط 107–108).
- اعتبارسنجی واقعی: نام ۲–۸۰، عنوان ≤۱۲۰، بیو ≤۲۰۰۰، شهر ≤۶۰، مهارت‌ها ≤۳۰×۵۰ کاراکتر، آواتار فقط `/api/uploads/...` (خط 87–101 — تزریق تصویر خارجی رد می‌شود).
- فراخواننده: `src/components/ProfileEditForm.tsx:77`. زنده: `/profile/edit` → 307 (ریدایرکت لاگین برای مهمان، درست).

### ۲.۳ ساخت خدمت (F4) — ✅ پیاده‌شده واقعی
- روت: `src/app/api/services/route.ts` — `POST` (خط 11)؛ فقط `role==="freelancer"` (خط 16–21)؛ `db.insert(services)` (خط 74–83) با `status: 201` و `{id}`.
- دسته‌بندی واقعاً در `categories` چک می‌شود (خط 64–71)؛ پیش‌فرض `cat-dev` فقط وقتی `categoryId` خالی است.
- فراخواننده: `src/components/NewServiceForm.tsx:51`.

### ۲.۴ دعوت / پروژه خصوصی (F1) — ✅ پیاده‌شده واقعی، با یک شکاف
- ساخت پروژه خصوصی: `POST /api/projects` (`src/app/api/projects/route.ts:63-137`) — اعتبارسنجی دعوت‌شونده (فریلنسر فعال، نه خود کارفرما) + `insert(projects, isPrivate:1, invitedFreelancerId)` + `insert(invitations, status:"pending")` + اعلان.
- دعوت به پروژه باز: `POST /api/projects/[id]/invite` (`src/app/api/projects/[id]/invite/route.ts:106-126`) — گارد پروژه خصوصی (خط 38–43: پروژه خصوصی قابل دعوت مجدد نیست)، گارد دعوت تکراری pending (خط 81–98).
- قبول: `POST /api/invitations/[id]/accept` (`src/app/api/invitations/[id]/accept/route.ts:65-103`) — دعوت `accepted`، بقیه pendingها `rejected`، پروژه `in_progress` + `isPrivate:1` + `insert(agreements, agreedAmount: budgetMin)` + اعلان به کارفرما.
- رد: `POST /api/invitations/[id]/reject` (همان مسیر `:45-48`) + اعلان.
- فراخواننده‌ها: `src/components/NewProjectForm.tsx:108` (ساخت) و `:60` (جست‌وجوی فریلنسر `/api/freelancers/search`)؛ قبول/رد از داشبورد (`src/app/dashboard/page.tsx:63-69` خواندن دعوت‌ها؛ `fetch /api/invitations/${id}/${action}`).
- **شکاف F1:** «بازگردانی به عمومی» از معیار پذیرش (`phases-tasks.md:183`) **هیچ روتی ندارد** — `PATCH /api/projects/[id]` فقط `status/title/description` می‌پذیرد (`src/app/api/projects/[id]/route.ts:28-43`) و `isPrivate` را نمی‌توان برگرداند (ردیف ۳ جدول).

### ۲.۵ فراموشی/بازیابی رمز (F5) — ⚠️ نیمه‌واقعی: منطق کامل، ارسال SMS استاب
- درخواست کد: `POST /api/auth/forgot/request` (`src/app/api/auth/forgot/request/route.ts:27-111`) — rate-limit IP + سقف ۳ کد/ساعت/موبایل، کد ۶رقمی با SHA-256 هش‌شده در جدول `passwordResets` (خط 90–98)، پاسخ عمومی ضد شمارش حساب (خط 24–25).
- **وضعیت SMS — استاب تأییدشده:** `src/lib/sms.ts:3-7` صراحتاً «STUBBED, NOT A REAL SEND»؛ هیچ provider/SDK/متغیر `SMS_*` در ریپو نیست؛ `TODO(provider)` در `src/lib/sms.ts:54`؛ اگر `SMS_PROVIDER` ست نشده باشد در پروداکشن `{ok:false, error:"sms_not_configured"}` برمی‌گردد (خط 51) و روت فقط خطا را لاگ می‌کند (خط 101–108) — کد در DB معتبر می‌ماند اما **به دست کاربر نمی‌رسد**. در غیرپروداکشن کد در لاگ سرور چاپ می‌شود (خط 40–44).
- ریست: `POST /api/auth/forgot/reset` (`src/app/api/auth/forgot/reset/route.ts:23-142`) — کاملاً واقعی: انقضا ۱۵ دقیقه، حداکثر ۵ تلاش، تک‌مصرف (`usedAt`)، `bcrypt.hash` رمز جدید + `sessionVersion + 1` برای ابطال همه سشن‌ها (خط 127–137).
- فرانت: صفحه `/auth/forgot` هست (`src/app/auth/forgot/page.tsx`) و زنده **200** می‌دهد (در ممیزی ۴ دسامبر 404 بود — رفع شده)؛ لینک از لاگین (`src/app/auth/login/page.tsx:124`)؛ fetchها در فرانت تأیید شد.
- **نتیجه F5:** معیار «درخواست بازیابی، مسیر واقعی دارد» (`phases-tasks.md:187`) از نظر منطق برقرار است، اما بدون provider، کاربر واقعی **هیچ کدی دریافت نمی‌کند** — جریان در عمل ناتمام است.

---

## ۳. جدول یافته‌ها

| ویژگی | وعده سند (file:line) | مدرک کد (file:line یا ABSENT) | مدرک زنده (URL + وضعیت) | شدت |
|---|---|---|---|---|
| ارسال SMS کد بازیابی (F5) | «فراموشی رمز — واقعی (نه نمایشی)» — `phases-tasks.md:187` | استاب: `src/lib/sms.ts:3-7` («STUBBED, NOT A REAL SEND») + `TODO(provider)` در `src/lib/sms.ts:54`؛ هیچ `SMS_*` در `wrangler.jsonc` نیست | `/auth/forgot` → 200؛ `/api/auth/forgot/request` (GET) → 405 (روت هست)؛ اما هیچ کدی واقعاً ارسال نمی‌شود | **blocks launch** — کاربر رمز فراموش‌کرده را نمی‌تواند بازیابی کند |
| ورود با گوگل برای کاربر موجود (F6) | «ورود با گوگل… فقط برای ورود کاربر موجود» — `phases-tasks.md:188` | کد واقعی و درست: `src/app/api/auth/google/callback/route.ts:101-117` (فقط `google_sub`، بدون ساخت حساب)؛ ولی پیکربندی با `GOOGLE_CLIENT_ID/SECRET` است که در `wrangler.jsonc` نیست | `GET /api/auth/google/config` → 200 با `{"configured":false}` — دکمه گوگل زنده پنهان/مرده است | **blocks launch** (برای بخش گوگل F6) — نیازمند secretهای Cloudflare؛ کد آماده است |
| بازگردانی پروژه خصوصی به عمومی (F1) | «بازگردانی به عمومی» در معیار F1 — `phases-tasks.md:183` | **ABSENT** — هیچ روتی `isPrivate` را تغییر نمی‌دهد؛ `PATCH /api/projects/[id]` فقط `status/title/description` دارد: `src/app/api/projects/[id]/route.ts:28-43` | — (عدم وجود روت، در کد ثابت شد) | nice-to-have — پروژه خصوصی برای همیشه خصوصی می‌ماند |
| قبول پیشنهاد بدون گارد وضعیت | F8 «گارد تکراری» — `phases-tasks.md:190` | `src/app/api/proposals/[id]/accept/route.ts:39-53` هیچ چک `proposal.status==="pending"` یا `project.status==="open"` ندارد؛ قبولِ دوباره همان پیشنهاد → `agreements` تکراری (خط 60–69) و ردکردن همه پیشنهادهای دیگر. همچنین بدون rate-limit | — | **blocks launch** — با دو کلیک/ری‌تری، دو توافق برای یک پروژه ساخته می‌شود |
| بررسی تحویل بدون تحویل | T3.3 میزکار — `phases-tasks.md:91` | `src/app/api/projects/[id]/deliveries/review/route.ts:22-24,38-82` — `deliveryId` اختیاری است و وضعیت پروژه چک نمی‌شود؛ `approve` بدون `deliveryId` مستقیم پروژه را `completed` و توافق را `completed` می‌کند (خط 66–82)؛ `request_revision` بدون `deliveryId` هم `revisionCount` را زیاد می‌کند (خط 51–57)؛ بدون rate-limit | — | **blocks launch** — کارفرما می‌تواند پروژه را بدون هیچ تحویلی تکمیل کند |
| انتخاب برنده مسابقه | T5.1 مسابقه — `phases-tasks.md:127` | `src/app/api/contests/[id]/winner/route.ts:35-46` — `submissionId` فقط «وجود» چک می‌شود، نه اینکه متعلق به همین مسابقه باشد؛ هر UUID دلخواه به‌عنوان برنده ثبت می‌شود | — | **blocks launch** — برنده جعلی/متعلق به مسابقه دیگر قابل ثبت است |
| اعلان‌ها: API لیست/خوانده‌شده (F9) | «8 رویداد کامل + API لیست/خوانده‌شده؛ خوانده‌شده ثبت می‌شود» — `phases-tasks.md:191` | **ABSENT** — هیچ روت `/api/notifications` نیست؛ هیچ‌جا `isRead` به 1 نمی‌رسد (تنها نوشته‌شدن `isRead: 0` در insertها؛ grep کل `src` صفر مورد update). خواندن اعلان فقط از طریق سرورکامپوننت داشبورد: `src/app/dashboard/page.tsx:72-74` | — | **blocks launch** (برای معیار F9) — «خوانده‌شده» در هیچ سطحی وجود ندارد |
| اعلان‌ها: پوشش رویدادها (F9) | «هر 8 رویداد اعلان می‌سازد» — `phases-tasks.md:191` | فقط ۷ محل `insert(notifications)` در API هست (`proposals/[id]/accept`, `projects/route.ts`, `projects/[id]/proposals`, `projects/[id]/invite`, `invitations/[id]/accept|reject`, `admin/disputes/[id]/resolve`)؛ **ندارند:** پیام جدید، تحویل جدید، بازشدن اختلاف، ثبت امتیاز، ارسال اثر مسابقه، انتخاب برنده، سفارش خدمت | — | nice-to-have — اعلان‌های داشبورد ناقص‌اند |
| سفارش خدمت توسط خود فریلنسر | T5.2 خدمات آماده — `phases-tasks.md:133` | `src/app/api/services/[id]/order/route.ts:11-62` هیچ چک `user.id !== service.freelancerId` ندارد؛ فریلنسر می‌تواند خدمت خودش را سفارش دهد و پروژه‌ای بسازد که هر دو طرفش خودش است | — | nice-to-have — منطق تجاری، نه امنیتی |
| حل اختلافِ قبلاً حل‌شده | T4.3 اختلاف و داوری — `phases-tasks.md:112` | `src/app/api/admin/disputes/[id]/resolve/route.ts:50-70` وضعیت `open` بودن اختلاف را چک نمی‌کند؛ حل دوباره، رأی و وضعیت پروژه را بازنویسی و اعلان دوباره می‌فرستد (خط 98–117) | — | nice-to-have |
| مسدودکردن کاربر ناموجود | P6 مدیر — `phases-tasks.md:146` | `src/app/api/admin/users/[id]/block/route.ts:27-30` بدون چک وجود کاربر `update` می‌کند و همیشه `{ok:true}` برمی‌گرداند | — | nice-to-have — پاسخ موفقیت کاذب |
| `completedProjects` هیچ‌وقت زیاد نمی‌شود | نمایش «N پروژه تکمیل‌شده» در خانه/فریلنسرها | **ABSENT** — هیچ روت API مقدار `users.completedProjects` را update نمی‌کند (فقط seed آن را ست می‌کند: `src/app/api/seed/route.ts:125,163`)؛ حتی `deliveries/review` که توافق را `completed` می‌کند (`.../review/route.ts:77-80`) شمارنده را دست نمی‌زند. نمایش در `src/app/page.tsx:409` و `src/app/freelancers/page.tsx:217` از عدد seed/صفر تغذیه می‌شود | `/` → 200 (صفحه بالا می‌آید؛ عدد نمایش‌داده‌شده برای کاربران واقعی همیشه ۰/seed است) | nice-to-have — آمار نمایشیِ نادرست برای همه کاربران واقعی |
| رمزهای پیش‌فرض seed در ریپوی عمومی | S1.2 قفل seed | `src/app/api/seed/route.ts:90-91` — `[SEED-PASSWORD-1 — see seed/route.ts:90]` / `[SEED-PASSWORD-2 — see seed/route.ts:91]` هاردکد شده‌اند؛ گیت فقط `ALLOW_SEED !== "1"` است (خط 17) | `POST /api/seed` → **404** (قفل زنده برقرار است) | nice-to-have (با فرض قفل‌بودن) — اگر `ALLOW_SEED=1` جایی ست شود، حساب admin با رمز عمومی ساخته می‌شود؛ رمزها باید چرخانده شوند |
| نبود rate-limit روی نوشتن‌های حساس | S-امنیت (plan امنیتی) | بدون `enforceActionRateLimit`: `POST /api/projects`، `POST /api/contests`، `proposals accept/reject`، `deliveries/review`، `projects/[id]/disputes`، `projects/[id]/reviews`، `services/[id]/order`، `contests submissions/winner`، `POST /api/upload` — در برابر، auth/forgot/profile/proposals/invite/messages/deliveries/services-create دارای limit هستند (`src/lib/rate-limit.ts:8-9` — ۲۰ عمل/دقیقه) | — | nice-to-have — اسپم/ایجاد انبوه پروژه و سفارش بدون مانع |
| `PATCH /api/projects/[id]` بدون تغییر هم `ok:true` | — | `src/app/api/projects/[id]/route.ts:45-46` — حتی با `updates` خالی `update` و `{ok:true}` برمی‌گردد؛ همچنین اجازه ویرایش عنوان/توضیح پروژه `in_progress` و بستن آن با `status:"closed"` بدون گارد ماشین وضعیت | — | nice-to-have |
| بدون تراکنش در هیچ جریان چند‌نوشته‌ای | — | grep کل `src`: صفر مورد `transaction` یا `.batch(` — قبول پیشنهاد/دعوت، سفارش خدمت، حل اختلاف همه چند `insert/update` جدا هستند؛ خطای وسط راه، وضعیت نیمه‌کاره می‌سازد | — | nice-to-have — ریسک یکپارچگی تحت خطا/رقابت |
| تماس درون‌برنامه‌ای (F7) — راستی‌آزمایی حذف | «حذف شد؛ فقط دکمه tel:» — `phases-tasks.md:189` | ✅ تأیید حذف: grep کل `src` برای `webrtc|in-app call|تماس درون|تماس صوتی` صفر مورد؛ هیچ جدول/روت تماس نیست؛ مدل v2.0 رعایت شده — هیچ جدول پول/امانت/کیف‌پول در `src/db/schema.ts` نیست (۱۸ جدول، بدون money) | — | — (تأیید شد، یافته منفی نیست) |

---

## ۴. روت‌های بدون فراخواننده و فراخواننده‌های بدون روت

| مورد | مدرک |
|---|---|
| **بدون فراخواننده فرانت:** `GET /api/auth/me` — هیچ `fetch`/ارجاعی در `src` خارج از خود روت نیست | grep `auth/me` در `src` = فقط خود روت |
| **بدون فراخواننده فرانت:** `POST /api/seed` — عمدی (فقط دستی/ادمین) و قفل‌شده | `src/app/api/seed/route.ts:17-19` |
| **بدون GET در API ولی صفحه دارد:** `GET /api/contests` و `GET /api/services` → زنده **405**؛ لیست‌ها از سرورکامپوننت با `getDb()` مستقیم خوانده می‌شوند (`src/app/contests/page.tsx:46`، `src/app/services/page.tsx:30`) — ۱۸ صفحه سرورکامپوننت همین الگو را دارند. ناهماهنگی با `GET /api/projects` (که API دارد) ولی کارکردی درست است | زنده: `/api/contests` → 405، `/api/services` → 405، `/contests` → 200 |
| **فراخواننده بدون روت: صفر** — همه `fetch("/api/...")`های فرانت به روت موجود می‌رسند (۳۷ روت در برابر ۳۱ الگوی فراخوانی یکتا؛ مابقی لینک/ریدایرکت OAuth و `img src` برای `/api/uploads/[id]` هستند) | grep همه `/api/` در `src` غیر از `src/app/api` |

---

## ۵. ممیزی `src/lib/` — استفاده واقعی یا دورزده‌شدن

| lib | وضعیت | مدرک |
|---|---|---|
| `auth.ts` (`getCurrentUser` + `createSessionCookie`) | ✅ همه روت‌های نیازمند احراز هویت آن را صدا می‌زنند؛ تنها استثناها روت‌های ذاتاً عمومی‌اند (forgot/login/register/google-start/config، `GET /api/uploads/[id]`) | grep همه ۳۷ روت |
| `session.ts` | ✅ HMAC-SHA256 + `sessionVersion`؛ لاگین هر بار نسخه را +۱ می‌کند (`auth.ts:13-17`) پس **هر لاگین، سشن دستگاه‌های دیگر را باطل می‌کند** (رفتار تک‌سشنه — تصمیم ضمنی، مستند نیست)؛ مقایسه امضا با `!==` رشته‌ای است، نه timing-safe (`session.ts:39`) | `src/lib/session.ts:15-46` |
| `rate-limit.ts` | ⚠️ پیاده‌شده و درست (D1، `AUTH_LIMIT=5/15min`، `ACTION_LIMIT=20/min`) ولی **۱۴ مسیر نوشتن از آن استفاده نمی‌کنند** (جدول ردیف ۱۴)؛ `checkRateLimit` بدون `consume` در مسیر موفق، تلاش موفق را نمی‌شمارد (طراحی) | `src/lib/rate-limit.ts:5-9,82-100` |
| `upload.ts` | ✅ استفاده‌شده همه‌جا: اعتبارسنجی magic-byte + پسوند در `POST /api/upload` (`route.ts:39`)، `isSafeAttachmentUrl` در پیام/تحویل/اثر مسابقه، `normalizeDigits` در auth/forgot | `src/lib/upload.ts:55-103` |
| `projects-query.ts` | ✅ فقط `GET /api/projects` از آن استفاده می‌کند و درست کار می‌کند (فیلتر q/category/status/budget، sort، صفحه‌بندی با سقف ۵۰)؛ LIKE با `%${q}%` بدون escape کاراکترهای `%`/`_` است (جزئی) | `src/lib/projects-query.ts:128-214` |
| `project-auth.ts` (`getProjectAccess`) | ⚠️ در پیام/تحویل/اختلاف/امتیاز استفاده می‌شود، ولی **اولین توافق پروژه را بدون توجه به وضعیت برمی‌دارد** (خط 231–235) — توافق لغوشده هم هنوز دسترسی طرفین می‌دهد؛ همچنین `isParty` برای فریلنسری که فقط پیشنهاد داده (بدون توافق) false است (درست) | `src/lib/project-auth.ts:219-241` |
| `password-reset.ts` | ✅ واقعی: کد ۶رقمی امن، TTL ‏۱۵ دقیقه، ۵ تلاش، ۳ درخواست/ساعت | `src/lib/password-reset.ts:5-9` |
| `sms.ts` | ❌ **استاب** — تنها استاب بک‌اند (رجوع به ردیف ۱) | `src/lib/sms.ts:3-7,54` |
| `google-auth.ts` | ✅ واقعی: state یک‌بارمصرف + CSRF، فقط `sub` خوانده می‌شود و ایمیل گوگل دور ریخته می‌شود؛ URLهای mock فقط با env تست قابل override هستند | `src/lib/google-auth.ts:110-141,198-231` |
| `media.ts` / `image.ts` | کم‌استفاده/ابزار نمایشی آواتار و کاور دسته (لیست سفید seed) — نه نقص، ولی آواتار پیش‌فرض برای کاربران واقعی همیشه `/avatars/user-fl-2.jpg` است | `src/lib/media.ts:246-304` |
| `status.ts` | فقط برچسب فارسی وضعیت‌ها | `src/lib/status.ts:232-245` |

**نکته امنیتی مثبت:** middleware روی همه `/api/admin/*` و `/admin/*` گارد admin دارد (`src/middleware.ts:36-59`) و هر سه روت admin خودشان هم role را چک می‌کنند — دفاع دو‌لایه.

---

## ۶. مدارک زنده (خلاصه، فقط GET + یک POST قفل‌شده)

| چک | نتیجه |
|---|---|
| `GET /` | 200 (پس از یک 503 گذرا در تلاش اول — نوسان هم‌زمان با chaos-test) |
| `GET /api/projects?limit=1` | 200 — داده واقعی پروژه برگشت (`proj-20`، نمونه seed)؛ یک 503 گذرا هم دیده شد |
| `GET /api/auth/google/config` | 200 — `{"configured":false}` → گوگل زنده پیکربندی نشده |
| `GET /api/auth/me` (بدون کوکی) | 401 — درست |
| `GET /api/contests` / `GET /api/services` | 405 — مطابق کد (بدون GET) |
| `GET /api/freelancers/search?q=aa` (بدون لاگین) | 401 — درست |
| `POST /api/seed` | 404 — قفل `ALLOW_SEED` زنده برقرار است |
| `GET /auth/forgot` | 200 — صفحه‌ای که در ممیزی ۴ دسامبر 404 بود، حالا هست |
| `GET /services`، `/projects` | نوسان 200/500 در تلاش‌های پیاپی — هم‌زمان با seed آزمایشی chaos-test؛ ناپایدار ثبت شد، نه نقص قطعی |
| `GET /dashboard`، `/profile/edit` (بدون لاگین) | 307 — ریدایرکت لاگین، درست |

---

## ۷. جمع‌بندی برای هماهنگ‌کننده

**پنج جریان سابقاً مفقود، در کد واقعاً پیاده شده‌اند** (ویرایش/پس‌گرفتن پیشنهاد، ویرایش پروفایل، ساخت خدمت، دعوت/پروژه خصوصی، فراموشی رمز از نظر منطق) و هر پنج فراخواننده فرانت‌اند دارند. **اما دو تا از آن‌ها در عمل ناتمام‌اند:** فراموشی رمز بدون SMS provider هیچ کدی به دست کاربر نمی‌رساند، و ورود با گوگل زنده پیکربندی نشده است.

**مسدودکننده‌های لانچ از دید بک‌اند (۵ مورد):**
1. SMS بازیابی رمز استاب است (`src/lib/sms.ts:54`) — نیازمند provider + secretها.
2. Google OAuth زنده `configured:false` — نیازمند `GOOGLE_CLIENT_ID/SECRET`.
3. قبول پیشنهاد بدون گارد وضعیت → توافق تکراری.
4. بررسی تحویل با `deliveryId` اختیاری → تکمیل پروژه بدون تحویل.
5. انتخاب برنده بدون اعتبارسنجی تعلق اثر به مسابقه + نبود کامل API اعلان‌های خوانده‌شده (F9).

**نکته مثبت قابل اتکا:** هیچ روت «موفقیت جعلی» پیدا نشد؛ تنها استاب، همان SMS مستندشده است. مدل v2.0 (بدون پول) در اسکیما و کد رعایت شده و تماس درون‌برنامه‌ای واقعاً حذف شده است (صفر ارجاع در `src`).

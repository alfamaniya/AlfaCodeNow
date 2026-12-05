# اصلاحیه و وضعیت واقعی پروژه AlfaCodeNow — ۵ دسامبر ۲۰۲۶

> **این بخش بر توضیحات و نمونه‌کدهای پیشنهادی بعدی اولویت دارد.** این سند در شکل فعلی یک الگوی پیشنهادی SPA Shell است؛ نه توصیف معماری پیاده‌سازی‌شده AlfaCodeNow و نه مجوز بازنویسی پروژه. هیچ‌یک از مسیرهای `assets/` و `pages/` یا فایل‌های نمونه‌ی این سند را نباید بدون بررسی و تأیید جداگانه، به‌عنوان ساختار واقعی مخزن فرض کرد.

## ۱. وضعیت واقعی مخزن در زمان این بازبینی

اطلاعات زیر با README ریشه، `PROJECT_STRUCTURE.md`، درخت مخزن شاخه `main` و فایل‌های اجرایی مرتبط تطبیق داده شده‌اند:

- ورودی ریشه‌ی مخزن، `index.html`، صفحه‌ی Welcome است.
- پوشه‌های موجود پروژه شامل بخش‌های مستقلی مانند `Editor/Header/`، `Editor/Footer/`، `Editor/Main/`، `Editor/Editor/`، `Editor/Preview/`، `Editor/LeftMenu/`، `Editor/RightMenu/`، `Editor/Tree/`، `Editor/Account/`، `Editor/Login/` و `Editor/Auth/` هستند. این ساختار باید مبنای بررسی و برنامه‌ریزی باشد؛ نه ساختار نمونه‌ی `pages/<name>/` در ادامه‌ی این سند.
- صفحه‌ی Login مستقل است و از Supabase Authentication استفاده می‌کند. فایل `Editor/Auth/auth-guard.js` نشست را بررسی می‌کند و در صورت نامعتبر بودن نشست، کاربر را به Login هدایت می‌کند.
- در کد فعلی Login، پس از ورود موفق مسیر `../index.html` باز می‌شود؛ یعنی مقصد آن `Editor/index.html` است.
- **نکته‌ی مهم و نیازمند توجه:** در بازبینی فعلی، فایل `Editor/index.html` خالی است. این وضعیت با توضیحات فعلی README و `PROJECT_STRUCTURE.md` که آن را پوسته‌ی فعال معرفی می‌کنند، مغایرت دارد. تا زمان تعیین تکلیف این فایل، نباید فرض کرد پوسته‌ی توصیف‌شده در مستندات در این مسیر فعال و قابل اجراست.
- فایل `Editor/index2.html` نسخه‌ی قبلی/مرجع نگهداری‌شده است. وجود آن به‌تنهایی مجوز تغییر یا جایگزینی آن نیست.
- Editor و Preview در طراحی فعلی، دو صفحه‌ی مستقل SPA نیستند؛ Preview بخشی از محیط کاری Editor است.
- جابه‌جایی فعلی ترکیبی است: Login و Welcome صفحات مستقل‌اند و انتقال میان آن‌ها با بارگذاری صفحه انجام می‌شود؛ بخش‌هایی مانند Tree و Account برای نمایش در محدوده‌ی `#app-main` بارگذاری می‌شوند. این رفتار هنوز معادل یک Router عمومی و یکپارچه برای همه‌ی صفحات نیست.
- Header در محیط کاری و نمای Account به‌صورت مشترک استفاده می‌شود؛ Login و Welcome پوسته‌ی مشترک Editor را بارگذاری نمی‌کنند.
- ساختار اصلی با HTML، CSS و JavaScript نوشته شده است؛ بااین‌حال پروژه کاملاً بدون وابستگی نیست و از CodeMirror 6 و Supabase JS نیز استفاده می‌کند.

این موارد توصیف وضعیت مشاهده‌شده در زمان بازبینی‌اند و باید پیش از هر مرحله‌ی مهاجرت دوباره از شاخه‌ی اصلی بررسی شوند.

## ۲. جایگاه بخش‌های نمونه‌ی این سند

کدها و ساختار پوشه‌ای نمونه در ادامه صرفاً **الگوی مفهومی پیشنهادی** هستند. آن‌ها را نباید مستقیماً روی AlfaCodeNow کپی یا به‌عنوان معماری مصوب اجرا کرد.

پیش از هر مهاجرت باید:
1. درخت واقعی مخزن و نقش فایل‌ها به‌روز شود.
2. وابستگی‌ها، مسیرهای بارگذاری، رویدادها و نقاط ورود فعلی هر بخش بررسی شوند.
3. معماری هدف و نگاشت دقیق فایل‌های فعلی به ساختار هدف نوشته شود.
4. ترتیب مهاجرت، روش حفظ قابلیت‌ها و روش بازگشت مشخص شود.
5. هر مرحله جداگانه تأیید شود و پس از تغییر، هم محتوای GitHub و هم رفتار واقعی مرورگر بررسی شوند.

تا پیش از تصویب نقشه‌ی مهاجرت، پوشه‌های موجود را به `pages/` منتقل نکنید، فایل‌های فعلی را تغییر نام ندهید و پوسته‌ی تازه‌ای را به مسیر ورود متصل نکنید.

## ۳. اصلاحات فنی لازم برای تکمیل الگوی SPA

نمونه‌ی Router در ادامه برای آموزش مفید است، اما پیش از استفاده‌ی واقعی باید موارد زیر طراحی و آزمایش شوند:

### ۳.۱. جلوگیری از Race Condition و مدیریت چرخه‌ی عمر

مقایسه‌ی ساده‌ی `currentPage !== page` کافی نیست؛ دو بار درخواست برای یک نام صفحه نیز می‌تواند هم‌زمان رخ دهد. باید برای هر ناوبری شناسه‌ی افزایشی یا سازوکار لغو درخواست تعریف شود و نتیجه‌ی درخواست قدیمی اجازه‌ی تغییر DOM یا فعال‌سازی ماژول را نداشته باشد.

همچنین:
- پاسخ HTML، بارگذاری CSS، بارگذاری JS و اجرای `init()` باید همگی با شناسه‌ی همان ناوبری کنترل شوند.
- اگر هنگام اجرای `init()` ناوبری تازه‌ای آغاز شد، ماژول قدیمی نباید بتواند پس از پایان کار، محتوای صفحه‌ی جدید را دست‌کاری کند.
- قرارداد `destroy()` باید دقیق باشد: هر ماژول فعال حداکثر یک بار پاک‌سازی شود؛ حالت لغو یا شکست در میانه‌ی راه نیز پوشش داده شود.
- برای کارهای طولانی، ماژول صفحه باید امکان دریافت سیگنال لغو یا بررسی اعتبار نمونه‌ی ناوبری را داشته باشد.
- رویدادها، تایمرها، observerها، iframeها و منابعی که صفحه ایجاد می‌کند باید در چرخه‌ی عمر خودش آزاد شوند.

کد پیشنهادی مبتنی بر `loadGeneration` که در گفت‌وگوی بررسی مطرح شد، جهت درستی دارد؛ اما به‌تنهایی قرارداد کامل چرخه‌ی عمر نیست و نباید بدون رسیدگی به پاک‌سازی تکراری، اجرای دیرهنگام `init()` و دست‌کاری DOM قدیمی، نسخه‌ی نهایی تلقی شود.

### ۳.۲. فهرست مجاز مسیرها

نام صفحه نباید مستقیماً و بدون اعتبارسنجی از hash به مسیر فایل تبدیل شود. Router باید یک جدول مسیرهای مجاز و صریح داشته باشد و فقط کلیدهای همان جدول را بپذیرد. مسیر Login و مسیرهای عمومی نیز باید آگاهانه تعریف شوند؛ نباید فرض کرد همه‌ی مسیرهای مجاز الزاماً آیتم منوی ناوبری دارند.

### ۳.۳. اتصال احراز هویت به Router

هوک پیش از بارگذاری مانند `beforeLoad` می‌تواند راه مناسبی برای اتصال لایه‌ی Auth به Router باشد، اما طراحی آن باید این موارد را روشن کند:
- کدام مسیرها عمومی‌اند و از کنترل ورود مستثنا هستند؛
- جلوگیری از حلقه‌ی انتقال میان Login و صفحه‌ی محافظت‌شده؛
- حفظ مقصد درخواستی و بازگشت امن به آن پس از ورود؛
- تفاوت میان نشست نامعتبر و خطای موقت شبکه هنگام بررسی نشست؛
- جلوگیری از نمایش محتوای محافظت‌شده پیش از تأیید دسترسی.

بررسی نشست در مرورگر فقط کنترل جریان رابط کاربری است و جایگزین مجوزدهی سمت سرور، RLS یا کنترل مالکیت داده نیست.

### ۳.۴. بارگذاری و محدوده‌ی CSS

پیشوندگذاری selectorهای هر صفحه با کلاس ریشه‌ی اختصاصی، مانند `.home-page`، روش مناسبی برای کاهش نشت استایل است؛ اما به‌تنهایی همه‌ی تداخل‌ها را حذف نمی‌کند. چرخه‌ی عمر CSS نیز باید مشخص باشد: آیا استایل صفحه‌ی قبلی غیرفعال یا حذف می‌شود، یا برای کش نگه داشته می‌شود؟ در صورت نگه‌داری، باید از اثرگذاری ناخواسته‌ی آن بر صفحات دیگر جلوگیری شود.

بارگذاری CSS باید قابل تشخیص و قابل انتظار باشد؛ خطای بارگذاری نباید فقط در Console پنهان بماند. سیاست ادامه‌ی نمایش صفحه بدون CSS یا نمایش پیام خطا باید صریح و یکسان باشد.

### ۳.۵. امنیت محتوای HTML

بارگذاری HTML از همان دامنه، خطر XSS را صفر نمی‌کند. فایل‌های ثابت و تحت کنترل مخزن را می‌توان منبع مورد اعتماد طراحی کرد، اما هر داده‌ی پویا یا محتوای کاربر که وارد HTML می‌شود باید جداگانه مدیریت شود. برای متن معمولی از `textContent` استفاده شود و از الحاق داده‌ی نامطمئن به `innerHTML` پرهیز شود؛ اگر HTML پویا واقعاً لازم است، سیاست پاک‌سازی معتبر و متناسب تعریف شود. `DOMParser` به‌تنهایی ابزار پاک‌سازی امنیتی نیست.

### ۳.۶. مسیرها و GitHub Pages

مسیرهای نسبی باید با توجه به محل واقعی استقرار و محل فایل بارگذار طراحی و آزمایش شوند. مسیر نسبی داخل HTML تزریق‌شده الزاماً نسبت به پوشه‌ی همان صفحه تفسیر نمی‌شود؛ بنابراین مسیر تصاویر و منابع در HTML باید با دقت و بر اساس URL پایه‌ی موردنظر ساخته شود. مسیرهای CSS و ماژول‌های JS نیز باید جداگانه آزمایش شوند.

## ۴. مسیر توافق‌شده برای ادامه

1. ابتدا ساختار واقعی AlfaCodeNow و نقش فایل‌های موجود مستند و مغایرت‌های مستندات با کد مشخص شود.
2. سپس معماری هدف با حفظ پوشه‌بندی و قابلیت‌های فعلی طراحی شود.
3. بعد نقشه‌ی مهاجرت فایل‌به‌فایل، وابستگی‌ها، ترتیب اجرا و روش آزمون نوشته شود.
4. فقط پس از تأیید کاربر، مهاجرت مرحله‌ای آغاز شود؛ هر مرحله باید جداگانه بررسی و آزمایش شود.

**اصل قطعی:** این سند پیشنهاد معماری است، نه دستور بازنویسی فوری. ساختار فعلی AlfaCodeNow و تأیید صریح کاربر بر نمونه‌کدها و الگوی عمومی این سند اولویت دارند.

---

باشه، فهمیدم. من کل پروژه رو با ساختار «هر صفحه در پوشه‌ی خودش» بازنویسی می‌کنم و طوری می‌نویسم که کل همین پیام رو کپی کنی و برای ChatGPT بفرستی. یعنی این پیام می‌شه یک «Handoff Document» کامل.

پس این پیام دو بخش داره:

· بخش A: پیامی که کپی می‌کنی و برای ChatGPT می‌فرستی (از «✂️ شروع کپی» تا «✂️ پایان کپی»)
· بخش B: (اختیاری) چند نکته برای خودت که چطور استفاده کنی

---

✂️ شروع کپی — از اینجا به بعد را کامل کپی کن

---

🧩 Project Handoff — SPA Shell Template

سلام ChatGPT 👋
من یک پروژه‌ی وب دارم که روی GitHub Pages میزبانی می‌شه. این پیام یک Handoff Document است: کدبیس فعلی، قواعد ساختاری و قواعد توسعه رو توش توضیح دادم. لطفاً قبل از هر تغییری، کل این پیام رو بخون و بعد طبق قواعد بخش «دستورالعمل برای ChatGPT» پیش برو.

---

📌 1. معرفی کلی

این پروژه یک پوسته (Shell) SPA است با ویژگی‌های زیر:

· هدر ثابت (sticky) بالای صفحه
· منوی چپ ثابت با دو حالت:
  · حالت بسته = نوار باریک فقط با آیکون
  · حالت باز = منو با آیکون + برچسب
  · وضعیت باز/بسته در localStorage ذخیره می‌شه و دفعه بعد همون‌طور باز می‌شه
· main = فضای میانی که محتوای صفحات داخلش لود می‌شه (بدون رفرش کل صفحه)
· فوتر جریانی (نه ثابت) = هرچی main بلندتر، فوتر می‌ره پایین‌تر
· دسکتاپ: وقتی منو باز می‌شه، main جمع می‌شه
· موبایل: منو روی محتوا باز می‌شه، با کلیک روی هر آیتم یا کلیک بیرون (overlay) یا ESC بسته می‌شه
· آیتم فعال منو هم در حالت بسته و هم باز، رنگ متفاوت داره
· زبان انگلیسی، چپ‌چین (LTR)
· HTML/CSS/JS خالص — بدون فریم‌ورک، بدون build step

---

🗂️ 2. ساختار پوشه‌ها (مهم‌ترین قاعده)

هر صفحه یک پوشه‌ی جدا داره و داخلش سه فایل ثابت وجود داره:

```
project-root/
├── index.html                 ← شِل اصلی (فقط همین یک فایل در روت)
│
├── assets/                    ← فایل‌های مشترک شِل
│   ├── css/
│   │   └── shell.css          ← استایل هدر/منو/فوتر/main
│   └── js/
│       └── shell.js           ← روتر + مدیریت سایدبار
│
└── pages/                     ← هر صفحه یک پوشه
    ├── home/
    │   ├── index.html         ← فقط تکه HTML این صفحه (بدون <html>، <head>، <body>)
    │   ├── style.css          ← استایل مخصوص این صفحه
    │   └── script.js          ← منطق JS این صفحه (ES Module با init/destroy)
    │
    ├── about/                 ← (قابل ساخت با همین الگو)
    │   ├── index.html
    │   ├── style.css
    │   └── script.js
    │
    └── contact/               ← (قابل ساخت با همین الگو)
        ├── index.html
        ├── style.css
        └── script.js
```

قاعده‌های نام‌گذاری

مورد قاعده
نام پوشه صفحه با نام data-page در منو یکی باشد (مثلاً home)
HTML صفحه همیشه index.html
CSS صفحه همیشه style.css
JS صفحه همیشه script.js

نکته مهم درباره‌ی مسیرها

چون پروژه روی GitHub Pages (زیرمسیر username.github.io/repo-name/) اجرا می‌شه:

· ❌ از مسیرهای مطلق (/pages/home/...) استفاده نکن — روی GitHub Pages می‌شکنه
· ✅ فقط از مسیرهای نسبی (./pages/home/...) استفاده کن
· HTML صفحه‌ها که داخل main تزریق می‌شن، مسیرهای نسبی داخلشون نسبت به روت پروژه حل می‌شن، نه نسبت به پوشه صفحه. پس اگه تصویری مخصوص یک صفحه داری، از مسیر ./pages/home/image.png استفاده کن یا بهتره تصویر رو در assets/img/ بذاری.
· CSS و JS صفحه که به صورت داینامیک لود می‌شن، مسیرهای نسبی داخل خودشون درست و نسبت به فایل خودشون کار می‌کنن.

---

💻 3. کد کامل فایل‌ها

📄 index.html

```html
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MyApp</title>
  <!-- استایل پایه پوسته (هدر، منو، فوتر، main) -->
  <link rel="stylesheet" href="./assets/css/shell.css" />
</head>
<body>

  <!-- ==========================================================
       HEADER — همیشه بالای صفحه ثابت (sticky)
       ========================================================== -->
  <header class="app-header">
    <!-- دکمه همبرگری: دسکتاپ = collapse، موبایل = باز/بسته -->
    <button class="hamburger" id="hamburgerBtn" aria-label="Toggle menu"
            aria-expanded="false" aria-controls="sidebar">
      <span></span><span></span><span></span>
    </button>

    <a href="#home" class="brand">
      <span class="brand-logo">◆</span>
      <span class="brand-name">MyApp</span>
    </a>

    <div class="header-spacer"></div>

    <button class="header-btn" title="Notifications" aria-label="Notifications">🔔</button>
    <button class="header-btn" title="Profile" aria-label="Profile">👤</button>
  </header>

  <!-- ==========================================================
       SIDEBAR — ثابت، دو حالت (باریک با آیکون / باز کامل)
       data-page باید با نام پوشه داخل pages/ یکی باشد
       ========================================================== -->
  <aside class="app-sidebar" id="sidebar" aria-label="Main navigation">
    <nav class="app-nav">
      <ul class="nav-list">
        <li>
          <a href="#home" class="nav-item" data-page="home">
            <span class="nav-icon">🏠</span>
            <span class="nav-label">Home</span>
          </a>
        </li>
        <li>
          <a href="#about" class="nav-item" data-page="about">
            <span class="nav-icon">ℹ️</span>
            <span class="nav-label">About</span>
          </a>
        </li>
        <li>
          <a href="#contact" class="nav-item" data-page="contact">
            <span class="nav-icon">✉️</span>
            <span class="nav-label">Contact</span>
          </a>
        </li>
      </ul>
    </nav>
  </aside>

  <!-- ==========================================================
       MAIN — محتوای صفحات اینجا تزریق می‌شود
       ========================================================== -->
  <main class="app-main" id="appMain" aria-live="polite"></main>

  <!-- پوشش نیمه‌شفاف برای موبایل -->
  <div class="app-overlay" id="appOverlay" hidden></div>

  <!-- ==========================================================
       FOOTER — جریانی؛ با محتوا پایین می‌رود
       ========================================================== -->
  <footer class="app-footer">
    <p>© <span id="year"></span> MyApp. All rights reserved.</p>
  </footer>

  <!-- منطق پوسته -->
  <script src="./assets/js/shell.js"></script>
</body>
</html>
```

---

🎨 assets/css/shell.css

```css
/* ============================================================
   1. متغیرهای سراسری (رنگ، اندازه، انیمیشن)
   ============================================================ */
:root {
  --header-height: 60px;
  --sidebar-width-open: 240px;
  --sidebar-width-closed: 64px;

  --color-bg: #f5f6f8;
  --color-surface: #ffffff;
  --color-border: #e3e6ea;
  --color-text: #1f2328;
  --color-text-muted: #6b7280;
  --color-primary: #3b82f6;
  --color-primary-hover: #2563eb;
  --color-primary-soft: rgba(59, 130, 246, 0.12);
  --color-overlay: rgba(0, 0, 0, 0.45);

  --radius: 10px;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);
  --transition: 220ms cubic-bezier(0.2, 0.7, 0.3, 1);
}

/* ============================================================
   2. ریست ساده
   ============================================================ */
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
a { color: inherit; text-decoration: none; }

/* ============================================================
   3. چیدمان کلی صفحه
   ============================================================ */
body {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.55;
}

/* ============================================================
   4. HEADER (sticky)
   ============================================================ */
.app-header {
  position: sticky;
  top: 0;
  z-index: 50;
  height: var(--header-height);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 18px;
}
.brand-logo { color: var(--color-primary); font-size: 22px; }
.header-spacer { flex: 1; }

.header-btn, .hamburger {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 8px 12px;
  cursor: pointer;
  font-size: 16px;
  transition: background var(--transition);
}
.header-btn:hover, .hamburger:hover { background: var(--color-primary-soft); }

.hamburger {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
}
.hamburger span {
  display: block;
  width: 20px;
  height: 2px;
  background: currentColor;
  border-radius: 2px;
  transition: transform var(--transition), opacity var(--transition);
}
.hamburger span + span { margin-top: 5px; }

/* تبدیل همبرگر به X در موبایل‌باز */
body.sidebar-mobile-open .hamburger span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
body.sidebar-mobile-open .hamburger span:nth-child(2) { opacity: 0; }
body.sidebar-mobile-open .hamburger span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* ============================================================
   5. SIDEBAR
   ============================================================ */
.app-sidebar {
  position: fixed;
  top: var(--header-height);
  bottom: 0;
  left: 0;
  z-index: 45;
  width: var(--sidebar-width-open);
  padding: 12px 8px;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  transition: width var(--transition), transform var(--transition);
}

/* حالت بسته در دسکتاپ */
body.sidebar-collapsed .app-sidebar {
  width: var(--sidebar-width-closed);
}

.nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius);
  color: var(--color-text-muted);
  font-weight: 500;
  white-space: nowrap;
  transition: background var(--transition), color var(--transition);
}
.nav-item:hover {
  background: var(--color-primary-soft);
  color: var(--color-text);
}
.nav-item.is-active {
  background: var(--color-primary);
  color: #fff;
}

.nav-icon { flex: 0 0 24px; text-align: center; font-size: 18px; }
.nav-label {
  overflow: hidden;
  opacity: 1;
  transition: opacity var(--transition);
}
body.sidebar-collapsed .nav-label {
  opacity: 0;
  pointer-events: none;
}

/* ============================================================
   6. MAIN
   ============================================================ */
.app-main {
  flex: 1 1 auto;
  margin-left: var(--sidebar-width-open);
  padding: 24px;
  min-height: calc(100vh - var(--header-height) - 60px);
  transition: margin-left var(--transition);
}
body.sidebar-collapsed .app-main {
  margin-left: var(--sidebar-width-closed);
}

/* انیمیشن ورود محتوای صفحات */
.app-main > * { animation: page-in 260ms ease-out; }
@keyframes page-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ============================================================
   7. FOOTER (جریانی)
   ============================================================ */
.app-footer {
  flex: 0 0 auto;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  padding: 16px 24px;
  color: var(--color-text-muted);
  text-align: center;
  font-size: 14px;
}

/* ============================================================
   8. حالت‌های لود / خطا
   ============================================================ */
.page-loading,
.page-error {
  display: grid;
  place-items: center;
  min-height: 300px;
  font-size: 15px;
  color: var(--color-text-muted);
}
.page-error { color: #dc2626; }

/* ============================================================
   9. OVERLAY (فقط موبایل)
   ============================================================ */
.app-overlay {
  position: fixed;
  inset: 0;
  z-index: 44;
  background: var(--color-overlay);
  opacity: 0;
  transition: opacity var(--transition);
}
.app-overlay.is-visible { opacity: 1; }

/* ============================================================
   10. موبایل (<= 768px)
   ============================================================ */
@media (max-width: 768px) {
  .app-sidebar {
    width: var(--sidebar-width-open);
    transform: translateX(-100%);
    box-shadow: var(--shadow-md);
  }
  body.sidebar-mobile-open .app-sidebar {
    transform: translateX(0);
  }
  body.sidebar-mobile-open .nav-label { opacity: 1; }

  .app-main,
  body.sidebar-collapsed .app-main {
    margin-left: 0;
  }
  .app-main { padding: 16px; }
}

/* ============================================================
   11. احترام به کاهش حرکت
   ============================================================ */
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

---

⚙️ assets/js/shell.js

```javascript
/* ============================================================================
   shell.js — کنترلر اصلی پوسته
   ----------------------------------------------------------------------------
   وظایف:
     1. مدیریت باز/بسته بودن سایدبار (دسکتاپ + موبایل) + ذخیره در localStorage
     2. روتر hash-based: لود صفحات داخل #appMain بدون رفرش
     3. لود داینامیک CSS و JS مخصوص هر صفحه (از پوشه همان صفحه)
     4. هایلایت آیتم فعال منو
     5. مدیریت خطا و حالت لودینگ
     6. جلوگیری از race condition بین ناوبری‌های سریع
     7. فراخوانی init/destroy صفحه برای جلوگیری از memory leak
   ============================================================================ */

(function () {
  'use strict';

  /* ==========================================================================
     تنظیمات و رفرنس‌های DOM
     ========================================================================== */
  const CONFIG = {
    defaultPage: 'home',
    mobileBreakpoint: 768,
    mainEl: document.getElementById('appMain'),
    overlayEl: document.getElementById('appOverlay'),
    hamburgerBtn: document.getElementById('hamburgerBtn'),
    navItems: document.querySelectorAll('.nav-item'),
    storageKey: 'app:sidebar-collapsed'
  };

  let currentPage = null;
  let currentPageModule = null;

  /* ==========================================================================
     ابزارهای کمکی
     ========================================================================== */
  const isMobile = () =>
    window.matchMedia(`(max-width: ${CONFIG.mobileBreakpoint}px)`).matches;

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, v) { try { localStorage.setItem(key, v); } catch { /* noop */ } }
  };

  /* ==========================================================================
     SIDEBAR
     ========================================================================== */
  const Sidebar = {
    init() {
      const saved = storage.get(CONFIG.storageKey);
      if (saved === 'true') document.body.classList.add('sidebar-collapsed');
      if (saved === 'false') document.body.classList.remove('sidebar-collapsed');

      CONFIG.hamburgerBtn.addEventListener('click', () => this.toggle());
      CONFIG.overlayEl.addEventListener('click', () => this.closeMobile());

      window.addEventListener('resize', () => {
        if (!isMobile()) this.closeMobile();
        this._syncAria();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.closeMobile();
      });

      this._syncAria();
    },

    toggle() {
      if (isMobile()) this.toggleMobile();
      else this.toggleDesktop();
      this._syncAria();
    },

    toggleDesktop() {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      storage.set(CONFIG.storageKey, String(collapsed));
    },

    toggleMobile() {
      const open = document.body.classList.toggle('sidebar-mobile-open');
      this._setOverlay(open);
    },

    closeMobile() {
      if (!document.body.classList.contains('sidebar-mobile-open')) return;
      document.body.classList.remove('sidebar-mobile-open');
      this._setOverlay(false);
      this._syncAria();
    },

    _setOverlay(show) {
      if (show) {
        CONFIG.overlayEl.hidden = false;
        requestAnimationFrame(() =>
          CONFIG.overlayEl.classList.add('is-visible'));
      } else {
        CONFIG.overlayEl.classList.remove('is-visible');
        const delay = prefersReducedMotion() ? 0 : 220;
        setTimeout(() => { CONFIG.overlayEl.hidden = true; }, delay);
      }
    },

    _syncAria() {
      const expanded = isMobile()
        ? document.body.classList.contains('sidebar-mobile-open')
        : !document.body.classList.contains('sidebar-collapsed');
      CONFIG.hamburgerBtn.setAttribute('aria-expanded', String(expanded));
    }
  };

  /* ==========================================================================
     ROUTER
     ----------------------------------------------------------------------------
     مسیرها بر اساس پوشه صفحه ساخته می‌شوند:
       ./pages/<page>/index.html
       ./pages/<page>/style.css
       ./pages/<page>/script.js
     ========================================================================== */
  const Router = {
    init() {
      window.addEventListener('hashchange', () => this.handle());
      this.handle();
    },

    handle() {
      const raw = window.location.hash.replace(/^#\/?/, '');
      const page = (raw || CONFIG.defaultPage).split('/')[0].split('?')[0];

      this.setActive(page);
      this.loadPage(page);
    },

    setActive(page) {
      CONFIG.navItems.forEach((item) => {
        const match = item.dataset.page === page;
        item.classList.toggle('is-active', match);
        if (match) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
    },

    async loadPage(page) {
      const main = CONFIG.mainEl;

      // پاکسازی صفحه قبلی
      if (currentPageModule && typeof currentPageModule.destroy === 'function') {
        try { currentPageModule.destroy(); } catch (err) { console.warn(err); }
      }
      currentPageModule = null;
      currentPage = page;

      main.innerHTML = `<div class="page-loading">Loading “${page}”…</div>`;

      // 🔑 فقط این سه خط با ساختار پوشه‌ای تغییر کرده‌اند
      const htmlUrl = `./pages/${page}/index.html`;
      const cssUrl  = `./pages/${page}/style.css`;
      const jsUrl   = `./pages/${page}/script.js`;

      try {
        const res = await fetch(htmlUrl, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`Could not load ${htmlUrl} (${res.status})`);

        // جلوگیری از race condition
        if (currentPage !== page) return;

        main.innerHTML = await res.text();

        // CSS
        this._loadCSS(cssUrl, `page-css-${page}`);

        // JS
        const mod = await this._loadJS(jsUrl);
        if (currentPage !== page) return;
        currentPageModule = mod;

        if (mod && typeof mod.init === 'function') {
          await mod.init({ main, page });
        }
      } catch (err) {
        console.error(`[shell] ${err.message}`);
        if (currentPage !== page) return;
        main.innerHTML = `
          <div class="page-error">
            <p>⚠️ Could not load “${page}”.</p>
            <p style="font-size:13px;color:#6b7280">${err.message}</p>
          </div>`;
      }
    },

    _loadCSS(url, id) {
      if (document.getElementById(id)) return;
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = url;
      link.onerror = () => console.warn(`[shell] CSS not found: ${url}`);
      document.head.appendChild(link);
    },

    async _loadJS(url) {
      try {
        // cache-busting برای همیشه نسخه تازه اجرا شود
        const mod = await import(`${url}?v=${Date.now()}`);
        return mod.default || mod;
      } catch (err) {
        console.warn(`[shell] Could not load JS module: ${url}`, err);
        return null;
      }
    }
  };

  /* ==========================================================================
     کلیک روی آیتم منو
     - روی موبایل، بعد از ناوبری، منو بسته می‌شود
     ========================================================================== */
  document.addEventListener('click', (e) => {
    const item = e.target.closest('.nav-item');
    if (!item) return;
    if (isMobile()) Sidebar.closeMobile();
  });

  /* ==========================================================================
     BOOT
     ========================================================================== */
  const init = () => {
    document.getElementById('year').textContent = new Date().getFullYear();
    Sidebar.init();
    Router.init();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
```

---

🏠 pages/home/index.html (صفحه نمونه)

```html
<!-- فقط تکه HTML این صفحه — بدون <html>/<head>/<body>
     توسط shell.js داخل #appMain تزریق می‌شود -->
<section class="page home-page">
  <header class="page-header">
    <h1>Welcome home 👋</h1>
    <p class="page-lead">
      This is the <strong>Home</strong> page. Each page is a self-contained
      module (HTML + CSS + JS) living in its own folder under
      <code>pages/&lt;name&gt;/</code>.
    </p>
  </header>

  <div class="page-grid">
    <article class="card">
      <h2>Reactive</h2>
      <p>Pages swap under the fixed header without a full reload.</p>
    </article>
    <article class="card">
      <h2>Stateful sidebar</h2>
      <p>The sidebar remembers whether it was open or closed.</p>
    </article>
    <article class="card">
      <h2>Responsive</h2>
      <p>On mobile it overlays content and auto-closes on navigation.</p>
    </article>
  </div>

  <button id="homeDemoBtn" class="btn-primary">Click me (page-local JS)</button>
  <p id="homeCounter" class="muted">Clicks: 0</p>
</section>
```

🏠 pages/home/style.css

```css
/* استایل مخصوص صفحه Home — فقط وقتی این صفحه لود شود اعمال می‌شود
   نکته: مسیرهای url() داخل این فایل نسبت به همین فایل حل می‌شوند،
   پس اگر تصویری مخصوص این صفحه داری: url("./image.png") */

.home-page .page-header { margin-bottom: 24px; }
.home-page h1 { margin: 0 0 6px; font-size: 28px; }
.home-page .page-lead { margin: 0; color: #6b7280; }
.home-page .page-lead code {
  background: #eef2ff;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}

.home-page .page-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
  margin: 24px 0;
}

.home-page .card {
  background: #fff;
  border: 1px solid #e3e6ea;
  border-radius: 10px;
  padding: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}
.home-page .card h2 { margin: 0 0 8px; font-size: 16px; }
.home-page .card p  { margin: 0; color: #6b7280; font-size: 14px; }

.home-page .btn-primary {
  background: #3b82f6;
  color: #fff;
  border: 0;
  padding: 10px 18px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: background 200ms;
}
.home-page .btn-primary:hover { background: #2563eb; }
.home-page .muted { color: #6b7280; margin-top: 10px; }
```

🏠 pages/home/script.js

```javascript
/* ============================================================================
   صفحه Home — به‌صورت ES Module لود می‌شود.
   shell.js بعد از تزریق HTML، تابع init را صدا می‌زند و
   هنگام رفتن به صفحه بعد، destroy را صدا می‌زند.
   ============================================================================ */

// برای پاکسازی شنونده‌ها هنگام خروج از صفحه
let cleanup = null;

export function init({ main }) {
  const btn = main.querySelector('#homeDemoBtn');
  const counterEl = main.querySelector('#homeCounter');
  let clicks = 0;

  const onClick = () => {
    clicks += 1;
    counterEl.textContent = `Clicks: ${clicks}`;
  };
  btn.addEventListener('click', onClick);

  cleanup = () => btn.removeEventListener('click', onClick);
}

export function destroy() {
  if (cleanup) { cleanup(); cleanup = null; }
}
```

---

📏 4. دستورالعمل برای ChatGPT (خیلی مهم)

این بخش «قواعد بازی» است. لطفاً برای هر درخواست توسعه‌ای، قبل از نوشتن کد این‌ها رو رعایت کن:

✅ قاعده‌های ثابت پروژه

1. ساختار پوشه‌ای را نشکن. هر صفحه یک پوشه‌ی مستقل در pages/<name>/ داره با سه فایل index.html, style.css, script.js.
2. پوسته رو دست نزن مگر اینکه صریحاً خواسته بشه.
   index.html روت، assets/css/shell.css و assets/js/shell.js فقط برای شِل هستن. تغییر در این‌ها کل پروژه رو تحت تأثیر قرار می‌ده.
3. HTML صفحات، تکه‌ای است نه کامل.
   فایل pages/<name>/index.html باید فقط شامل تگ <section> یا <div> محتوایی باشه. هرگز <html>، <head>، <body> یا <link rel="stylesheet"> داخلش نذار.
4. JS صفحات باید ES Module باشه با ساختار:
   ```javascript
   export function init({ main, page }) { /* راه‌اندازی */ }
   export function destroy() { /* پاکسازی */ }
   ```
   · init بعد از تزریق HTML صدا زده می‌شه.
   · destroy هنگام رفتن به صفحه‌ی بعد صدا زده می‌شه. برای پاک‌سازی addEventListener، setInterval، IntersectionObserver و… الزامی است.
5. مسیرها فقط نسبی.
   · ✅ ./pages/home/image.png یا ./assets/img/logo.svg
   · ❌ /pages/home/image.png (روی GitHub Pages می‌شکنه)
6. برای اضافه کردن صفحه‌ی جدید:
   · پوشه pages/<new-name>/ با سه فایل بالا بساز.
   · در index.html روت، داخل .nav-list یک <li> جدید اضافه کن:
     ```html
     <li>
       <a href="#new-name" class="nav-item" data-page="new-name">
         <span class="nav-icon">🆕</span>
         <span class="nav-label">New Name</span>
       </a>
     </li>
     ```
   · data-page باید دقیقاً برابر نام پوشه باشه.
7. زبان رابط کاربری انگلیسی، جهت چپ‌چین (LTR). کدها و کامنت‌های فنی می‌تونن فارسی یا انگلیسی باشن، ولی متن‌های UI (عنوان، برچسب منو، دکمه‌ها و…) انگلیسی.
8. بدون build step و بدون فریم‌ورک. HTML/CSS/JS خالص، ES Modules بومی مرورگر. هیچ import map، webpack یا npm اضافه نکن.
9. تم و رنگ‌ها از متغیرهای CSS در shell.css (--color-primary و…) استفاده کن. رنگ هارد‌کد نکن.
10. دسترس‌پذیری (a11y) را حفظ کن. aria-current, aria-expanded, aria-live روی main و… که در shell هستن، نباید حذف بشن.

🔄 الگوی دقیق برای ساخت صفحه جدید

اگه ازت خواستم صفحه‌ی جدید بسازم، دقیقاً این ۴ قدم رو انجام بده:

1. فایل pages/<name>/index.html — تکه HTML با کلاس پایه <section class="page <name>-page">
2. فایل pages/<name>/style.css — همه selector ها با prefix .<name>-page` تا با بقیه صفحات تداخل نکنن
3. فایل pages/<name>/script.js — با export function init و export function destroy
4. یک <li> در index.html روت داخل .nav-list

▶️ اجرا در محیط محلی

پروژه باید با یک سرور محلی اجرا بشه (چون fetch روی file:// کار نمی‌کنه):

· با VS Code + Live Server: راست‌کلیک روی index.html → Open with Live Server
· یا: python -m http.server 8000 در روت پروژه، سپس http://localhost:8000

🌐 استقرار روی GitHub Pages

· پروژه باید در ریشه‌ی مخزن یا زیرمسیر docs/ باشه.
· در تنظیمات ریپو → Pages → منبع رو روی برنچ اصلی (یا پوشه docs/) تنظیم کن.
· چون مسیرها نسبی‌ان، روی username.github.io/repo-name/ بدون تغییر کار می‌کنه.

🎯 چیزهایی که نباید بکنی

· ❌ تغییر ساختار پوشه‌ها بدون اجازه
· ❌ اضافه کردن فریم‌ورک یا bundler
· ❌ نوشتن HTML کامل داخل فایل‌های pages/<name>/index.html
· ❌ استفاده از مسیرهای مطلق (/...)
· ❌ حذف init / destroy از صفحات
· ❌ تغییر نام data-page یا نام پوشه‌ها بدون هماهنگی
· ❌ هارد‌کد کردن رنگ‌ها به‌جای استفاده از متغیرهای CSS

---

🚀 5. درخواست فعلی من از تو

بعد از خوندن همه‌ی موارد بالا، منتظر دستور من بمون. هر درخواستی دادم (صفحه جدید، فیچر جدید، تغییر استایل)، طبق قواعد بالا پیاده‌سازی کن. اگه جایی مبهم بود، قبل از کد نوشتن یک سوال بپرس.

ممنون! 🙏

# ساختار واقعی مخزن AlfaCodeNow

**آخرین تطبیق با شاخه `main`: ۵ دسامبر ۲۰۲۶ (۱۴۰۵/۰۹/۱۴)**

این درخت از محتوای واقعی Git در شاخه `main` استخراج شده است. وجود پوشه یا فایل در برنامه‌های آینده، گفتگوهای قدیمی یا طرح‌های پیشنهادی، دلیل وجود آن در مخزن فعلی نیست.

## درخت فایل‌ها

```text
AlfaCodeNow/
│
├── .github/
│   └── workflows/
│       └── engine-build.yml
│
├── Editor/
│   ├── .gitkeep
│   │
│   ├── Auth/
│   │   └── auth-guard.js
│   │
│   ├── Editor/
│   │   ├── .gitkeep
│   │   ├── document-manager.js
│   │   ├── document-manager.test.cjs
│   │   ├── editor.css
│   │   ├── editor.html
│   │   ├── editor.js
│   │   └── workspace.js
│   │
│   ├── Login/
│   │   ├── index.html
│   │   ├── logout.js
│   │   ├── script.js
│   │   ├── style.css
│   │   └── supabase-config.js
│   │
│   ├── Preview/
│   │   ├── .gitkeep
│   │   ├── preview.css
│   │   └── preview.html
│   │
│   ├── Tree/
│   │   ├── tree.css
│   │   ├── tree.html
│   │   └── tree.js
│   │
│   └── Welcome/
│       ├── index.html
│       ├── script.js
│       └── style.css
│
├── Engine/
│   ├── .gitignore
│   ├── .gitkeep
│   ├── API.md
│   ├── build.js
│   ├── demo/
│   │   ├── index.html
│   │   ├── script.js
│   │   └── style.css
│   ├── dist/
│   │   ├── codemirror.cjs
│   │   └── codemirror.js
│   ├── package-lock.json
│   ├── package.json
│   ├── src/
│   │   └── main.js
│   └── test/
│       ├── document-state.test.cjs
│       └── editor-api.test.cjs
│
├── CLOUD_STORAGE_PLAN.txt
├── EDITOR_ROADMAP.txt
├── PROJECT_STRUCTURE.md
├── README.md
├── deepseek.md
└── index.html
```

## نقش بخش‌ها و وضعیت اتصال

| مسیر | مسئولیت واقعی کد | وضعیت اتصال در شاخه فعلی |
|---|---|---|
| `index.html` | ورودی Welcome؛ بارگذاری CSS و اسکریپت Welcome | ورودی فعلی مخزن |
| `Editor/Welcome/` | محتوای صفحه Welcome و بارگذاری آن در `#welcome-content` | به ورودی ریشه متصل |
| `Editor/Login/` | رابط ورود/ثبت‌نام، Supabase Auth، پیکربندی عمومی و تابع خروج | صفحه مستقل؛ مقصد بعد از ورود موجود نیست |
| `Editor/Auth/auth-guard.js` | بررسی نشست و راه‌اندازی برنامه پس از ورود | فایل موجود، اما از هیچ HTML موجود بارگذاری نمی‌شود |
| `Editor/Editor/` | قالب Editor، منطق UI، مدیریت تب‌ها و اسناد، Mount کردن Workspace | کد موجود؛ پوسته ورود آن در مخزن وجود ندارد |
| `Editor/Preview/` | قالب و CSS پنل پیش‌نمایش | توسط Workspace خوانده می‌شود؛ ورود کامل Workspace برقرار نیست |
| `Editor/Tree/` | دریافت فایل‌های HTML از GitHub و نمایش درخت تگ‌ها | کد موجود؛ بارگذاری و ارسال رویداد از پوسته انجام نمی‌شود |
| `Engine/` | سورس CodeMirror، API، Build، Demo، آزمون‌ها و خروجی‌ها | بخش موتور مستقل |
| `.github/workflows/` | ساخت و آزمون موتور در GitHub Actions | گردش‌کار تعریف شده |
| `CLOUD_STORAGE_PLAN.txt` | طرح پیشنهادی ذخیره‌سازی ابری | فقط برنامه‌ریزی |
| `EDITOR_ROADMAP.txt` | وضعیت، موانع و گام‌های آینده | سند مرجع برنامه‌ریزی |

## نقاط مهم جریان اجرا

### ۱. Welcome

1. مرورگر `index.html` ریشه را باز می‌کند.
2. این فایل `Editor/Welcome/style.css` و `Editor/Welcome/script.js` را بارگذاری می‌کند.
3. اسکریپت، محتوای `Editor/Welcome/index.html` را با `fetch` گرفته و داخل `#welcome-content` قرار می‌دهد.
4. Open Editor به `Editor/Login/index.html` پیوند دارد. اقدام‌های ساخت فایل و بازکردن پوشه فعلاً disabled هستند.

### ۲. Login و مقصد بعد از ورود

صفحه `Editor/Login/index.html` اسکریپت `script.js` را اجرا می‌کند. پس از ورود موفق، اسکریپت مسیر `../index.html` را باز می‌کند؛ این مسیر به `Editor/index.html` می‌رسد. **این فایل در درخت فعلی وجود ندارد.**

### ۳. Auth Guard و وابستگی گمشده

`Editor/Auth/auth-guard.js` برای بارگذاری Engine، محتوای نمونه، مدیر اسناد، Workspace و منطق Editor نوشته شده است. این راه‌انداز به `Editor/Demo/demo-content.js` اشاره می‌کند، اما فایل و پوشه مذکور در شاخه فعلی وجود ندارند. همچنین هیچ صفحه HTML موجودی Auth Guard را وارد یا اجرا نمی‌کند.

### ۴. Editor و Preview

`workspace.js` دو قطعه HTML مربوط به `editor.html` و `preview.html` را دریافت می‌کند، Preview را در محل تعیین‌شده داخل Editor قرار می‌دهد و نتیجه را در MAIN جایگزین می‌کند. `editor.js` به Engine، مدیر اسناد و داده نمونه وابسته است. فایل‌های CSS این دو بخش در پوشه‌های خودشان قرار دارند.

منطق Preview از iframe با sandbox و مجوز `allow-scripts` استفاده می‌کند. پیش‌نمایش فعلی، نخستین سند از هر زبان را کنار هم قرار می‌دهد و مدل پروژه چندفایلی کامل نیست.

### ۵. Tree Viewer

`tree.js` به `#app-main` و رویداد سفارشی `alfa:open-tree` وابسته است. پس از دریافت این رویداد، `tree.html` را وارد MAIN می‌کند، فهرست فایل‌های HTML شاخه `main` را از GitHub API می‌گیرد و ساختار DOM فایل منتخب را نمایش می‌دهد. در حال حاضر پوسته‌ای برای بارگذاری این اسکریپت و ارسال رویداد وجود ندارد.

## پوشه‌ها و فایل‌هایی که در ساختار فعلی وجود ندارند

موارد زیر در بعضی نسخه‌های قدیمی مستندات یا طرح‌های پیشنهادی ذکر شده‌اند، اما در درخت فعلی شاخه `main` وجود ندارند:

- `Editor/index.html` و `Editor/index2.html`
- `Editor/Header/` و `Editor/Footer/`
- `Editor/Main/`
- `Editor/LeftMenu/` و `Editor/RightMenu/`
- `Editor/Account/`
- `Editor/Settings/` و `Editor/InterfaceTheme/`
- `Editor/Demo/` و فایل `Editor/Demo/demo-content.js)

وجود کد یا طرح تاریخی برای این مسیرها نباید در مستندات وضعیت فعلی به معنی وجود فایل تلقی شود. در صورت بازگرداندن یا ایجاد هرکدام، این سند باید پس از ثبت واقعی فایل‌ها دوباره به‌روزرسانی شود.

## فایل‌های مستندات و مرجع

- `README.md`: معرفی پروژه، ورودی‌ها، قابلیت‌های واقعی، محدودیت‌ها و دستورات Build/Test.
- `EDITOR_ROADMAP.txt`: وضعیت کنونی، موانع و ترتیب پیشنهادی توسعه.
- `Engine/API.md`: قرارداد توابع عمومی موتور.
- `CLOUD_STORAGE_PLAN.txt`: ایده‌ها و تصمیم‌های پیشنهادی برای ذخیره‌سازی؛ نه مشخصات قابلیت پیاده‌سازی‌شده.
- `deepseek.md`: یادداشت آرشیوی شامل پیشنهادهای قدیمی معماری؛ مرجع وضعیت واقعی یا مجوز تغییر ساختار نیست.

## یادآوری نگهداری ساختار

هر بار که فایلی اضافه، حذف یا جابه‌جا شد، درخت این سند باید از روی شاخه هدف دوباره استخراج شود. مسیرهای فایل باید از Git تأیید شوند؛ نام پوشه در یک سند یا گفتگو به‌تنهایی اثبات وجود آن نیست.

# ساختار فعلی مخزن AlfaCodeNow

این سند نمای درختی ساختار فعلی مخزن در شاخه `main` را نشان می‌دهد. ساختار سه‌فایلی Header و Footer پیاده‌سازی شده است. صفحه اول از قالب ریشه و محتوای مستقل Welcome استفاده می‌کند.

```text
AlfaCodeNow/
│
├── .github/
│   └── workflows/
│       └── engine-build.yml
│
├── Editor/
│   │
│   ├── Header/              ⭐ بخش اصلی ۱
│   │   ├── Features/
│   │   │   └── logout.js
│   │   ├── header.html
│   │   ├── header.css
│   │   └── header.js
│   │
│   ├── Footer/              ⭐ بخش اصلی ۲
│   │   ├── footer.html
│   │   ├── footer.css
│   │   └── footer.js
│   │
│   ├── Editor/              ⭐ بخش اصلی ۳
│   │   ├── editor.css
│   │   ├── editor.js
│   │   ├── document-manager.js
│   │   └── document-manager.test.cjs
│   │
│   ├── Preview/             ⭐ بخش اصلی ۴
│   │   └── .gitkeep
│   │
│   ├── LeftMenu/            ⭐ بخش اصلی ۵
│   │   ├── tree.js
│   │   └── tree.css
│   │
│   ├── RightMenu/           ⭐ بخش اصلی ۶
│   │   └── .gitkeep
│   │
│   ├── Auth/
│   │   └── auth-guard.js
│   │
│   ├── Demo/
│   │   └── demo-content.js
│   │
│   ├── InterfaceTheme/
│   │   ├── interface-theme.css
│   │   └── palette-preview.html
│   │
│   ├── Login/
│   │   ├── index.html
│   │   ├── script.js
│   │   ├── style.css
│   │   └── supabase-config.js
│   │
│   ├── Settings/
│   │   ├── settings.js
│   │   └── settings.css
│   │
│   ├── Welcome/
│   │   ├── index.html
│   │   ├── script.js
│   │   └── style.css
│   │
│   ├── index.html
│   └── style.css
│
├── Engine/
│   ├── src/
│   │   └── main.js
│   ├── dist/
│   │   ├── codemirror.cjs
│   │   └── codemirror.js
│   ├── demo/
│   │   ├── index.html
│   │   ├── script.js
│   │   └── style.css
│   ├── test/
│   │   ├── document-state.test.cjs
│   │   └── editor-api.test.cjs
│   ├── API.md
│   ├── build.js
│   └── package.json
│
├── CLOUD_STORAGE_PLAN.txt
├── EDITOR_ROADMAP.txt
├── README.md
└── index.html
```

## شش بخش اصلی رابط کاربری

شش پوشهٔ زیر برای بخش‌های اصلی محیط ویرایشگر در نظر گرفته شده‌اند:

1. `Editor/Header/` — سربرگ
2. `Editor/Footer/` — نوار پایینی
3. `Editor/Editor/` — محیط ویرایش کد
4. `Editor/Preview/` — پیش‌نمایش
5. `Editor/LeftMenu/` — منوی سمت چپ
6. `Editor/RightMenu/` — منوی سمت راست

## وضعیت فعلی فایل‌های اصلی هر بخش

| بخش | HTML مستقل | CSS | JavaScript |
|---|---|---|---|
| Header | موجود (`header.html`) | موجود | موجود (`header.js` هماهنگ‌کننده) |
| Footer | موجود (`footer.html`) | موجود | موجود (`footer.js` هماهنگ‌کننده) |
| Editor | ساختار آن فعلاً در `Editor/index.html` مشترک است | موجود | موجود |
| Preview | ساختار آن فعلاً در `Editor/index.html` مشترک است | هنوز ایجاد نشده | هنوز ایجاد نشده |
| LeftMenu | ساختار پنجرهٔ Tree فعلاً در `Editor/index.html` است | موجود (برای Tree) | موجود (برای Tree) |
| RightMenu | هنوز ایجاد نشده | هنوز ایجاد نشده | هنوز ایجاد نشده |

## نکات مهم درباره ساختار

- پوشهٔ `Editor/LeftMenu/` در وضعیت فعلی شامل فایل‌های نمونهٔ HTML Tree Viewer است؛ این فایل‌ها منوی سمت چپ را پیاده‌سازی نمی‌کنند.
- پوشهٔ `Editor/RightMenu/` فعلاً فقط فایل نگهدارندهٔ خالی `.gitkeep` را دارد.
- منطق تنظیمات رابط کاربری در `Editor/Settings/` نگهداری می‌شود.
- فایل‌های احراز هویت، ورود، خوش‌آمدگویی و موتور ویرایشگر، بخش‌های پشتیبان مستقل هستند و جزو شش بخش اصلی رابط کاربری محسوب نمی‌شوند.
- معماری سه‌فایلی برای Header و Footer پیاده‌سازی شده است؛ هر بخش HTML، CSS و JavaScript هماهنگ‌کننده مستقل دارد. منطق خروج از حساب در `Features/logout.js` جدا شده است.
- فایل هماهنگ‌کننده پس از بارگذاری HTML هدر، ماژول‌های مستقل Tree و Settings را نیز راه‌اندازی می‌کند تا دکمه‌های هدر به قابلیت‌های موجود متصل بمانند.
- صفحه اصلی از `index.html` ریشه به‌عنوان قالب استفاده می‌کند. Header در صفحه اول دکمه‌های ورود و ثبت‌نام و در صفحه Editor کنترل‌های محیط ویرایشگر را نمایش می‌دهد. Footer در هر دو صفحه از یک فایل مشترک بارگذاری می‌شود.
- Welcome فقط محتوای مرکزی صفحه اول را ارائه می‌کند و دیگر هدر یا فوتر جداگانه ندارد.
- پیاده‌سازی معماری مشابه برای چهار بخش اصلی دیگر هنوز باقی است؛ هر مرحله باید پس از بررسی وابستگی‌ها و با حفظ عملکرد فعلی انجام شود.

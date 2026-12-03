# ساختار فعلی مخزن AlfaCodeNow

این سند نمای درختی ساختار فعلی مخزن در شاخه `main` را نشان می‌دهد. معماری سه‌فایلی برای بخش Header پیاده‌سازی شده و پنج بخش اصلی دیگر هنوز در وضعیت فعلی یا در انتظار پیاده‌سازی هستند.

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
│   │   └── .gitkeep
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
| Footer | هنوز ایجاد نشده | هنوز ایجاد نشده | هنوز ایجاد نشده |
| Editor | ساختار آن فعلاً در `Editor/index.html` مشترک است | موجود | موجود |
| Preview | ساختار آن فعلاً در `Editor/index.html` مشترک است | هنوز ایجاد نشده | هنوز ایجاد نشده |
| LeftMenu | ساختار پنجرهٔ Tree فعلاً در `Editor/index.html` است | موجود (برای Tree) | موجود (برای Tree) |
| RightMenu | هنوز ایجاد نشده | هنوز ایجاد نشده | هنوز ایجاد نشده |

## نکات مهم درباره ساختار

- پوشهٔ `Editor/LeftMenu/` در وضعیت فعلی شامل فایل‌های نمونهٔ HTML Tree Viewer است؛ این فایل‌ها منوی سمت چپ را پیاده‌سازی نمی‌کنند.
- پوشهٔ `Editor/RightMenu/` فعلاً فقط فایل نگهدارندهٔ خالی `.gitkeep` را دارد.
- منطق تنظیمات رابط کاربری در `Editor/Settings/` نگهداری می‌شود.
- فایل‌های احراز هویت، ورود، خوش‌آمدگویی و موتور ویرایشگر، بخش‌های پشتیبان مستقل هستند و جزو شش بخش اصلی رابط کاربری محسوب نمی‌شوند.
- معماری سه‌فایلی برای بخش Header در این مرحله پیاده‌سازی شده است: `header.html` ساختار، `header.css` ظاهر و `header.js` بارگذاری و هماهنگی را بر عهده دارند. منطق خروج از حساب در `Features/logout.js` جدا شده است.
- فایل هماهنگ‌کننده پس از بارگذاری HTML هدر، ماژول‌های مستقل Tree و Settings را نیز راه‌اندازی می‌کند تا دکمه‌های هدر به قابلیت‌های موجود متصل بمانند.
- پیاده‌سازی معماری مشابه برای پنج بخش دیگر هنوز باقی است؛ هر مرحله باید پس از بررسی وابستگی‌ها و با حفظ عملکرد فعلی انجام شود.

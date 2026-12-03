# ساختار فعلی مخزن AlfaCodeNow

این سند نمای درختی ساختار فعلی مخزن در شاخه `main` را نشان می‌دهد. فایل فعال پوسته `Editor/index.html` است و نسخه قبلی آن با نام `Editor/index2.html` حفظ شده است. در پوسته واردشده، ساختار HTML هدر، فوتر و منوها مستقیماً در `Editor/index.html` قرار دارد؛ فایل‌های HTML مستقل Header و Footer برای صفحات دیگر حفظ شده‌اند.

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
│   │   ├── left-menu.css
│   │   ├── tree.js
│   │   └── tree.css
│   │
│   ├── RightMenu/           ⭐ بخش اصلی ۶
│   │   ├── right-menu.html
│   │   ├── right-menu.css
│   │   └── right-menu.js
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
│   ├── index2.html           (نسخه قبلی فایل اصلی)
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
| Header | در پوسته Editor داخل `Editor/index.html`؛ برای صفحات دیگر `header.html` | موجود | موجود (`header.js`) |
| Footer | در پوسته Editor داخل `Editor/index.html`؛ برای صفحات دیگر `footer.html` | موجود | بارگذار مستقل موجود |
| Editor | فعلاً در پوسته اصلی نمایش داده نمی‌شود | موجود | موجود |
| Preview | فعلاً در پوسته اصلی نمایش داده نمی‌شود | در فایل‌های Editor موجود | منطق در فایل Editor موجود |
| LeftMenu | جایگاه و ساختار اصلی در `Editor/index.html` | موجود (`left-menu.css`) | منطق Tree مستقل باقی است |
| RightMenu | در پوسته Editor داخل `Editor/index.html`؛ برای صفحات دیگر `right-menu.html` | موجود | موجود |

## نکات مهم درباره ساختار

- پوشهٔ `Editor/LeftMenu/` در وضعیت فعلی شامل فایل‌های نمونهٔ HTML Tree Viewer است؛ این فایل‌ها منوی سمت چپ را پیاده‌سازی نمی‌کنند.
- ساختار HTML منوی راست در پوسته واردشده مستقیماً در `Editor/index.html` قرار دارد؛ فایل `right-menu.html` برای صفحاتی که هنوز از بارگذاری مستقل استفاده می‌کنند حفظ شده است.
- منطق تنظیمات رابط کاربری در `Editor/Settings/` نگهداری می‌شود.
- فایل‌های احراز هویت، ورود، خوش‌آمدگویی و موتور ویرایشگر، بخش‌های پشتیبان مستقل هستند و جزو شش بخش اصلی رابط کاربری محسوب نمی‌شوند.
- در پوسته واردشده، HTML هدر و فوتر مستقیماً در `Editor/index.html` قرار دارد؛ CSS و منطق رفتار آن‌ها در فایل‌های مستقل حفظ شده‌اند. صفحات مستقل Welcome، Login و Account همچنان می‌توانند از HTMLهای جداگانه استفاده کنند.
- فایل هماهنگ‌کننده هدر، در پوسته جدید ساختار HTML موجود را بدون بارگذاری دوباره حفظ می‌کند و منطق منوی راست و خروج از حساب را راه‌اندازی می‌کند. ماژول‌های Tree و Settings فقط هنگامی بارگذاری می‌شوند که محیط کاری ویرایشگر در صفحه وجود داشته باشد.
- صفحه اصلی از `index.html` ریشه به‌عنوان قالب استفاده می‌کند. Header در صفحه اول دکمه‌های ورود و ثبت‌نام و در صفحه Editor کنترل‌های محیط ویرایشگر را نمایش می‌دهد. Footer در هر دو صفحه از یک فایل مشترک بارگذاری می‌شود.
- Welcome فقط محتوای مرکزی صفحه اول را ارائه می‌کند و دیگر هدر یا فوتر جداگانه ندارد.
- پوسته فعلی فقط شامل Header، Left Menu، فضای خالی MAIN، Right Menu و Footer است. انتقال تدریجی Editor، Preview، Tree، Settings و Account به MAIN در مراحل بعدی انجام می‌شود؛ تا آن زمان این قابلیت‌ها در پوسته فعلی نمایش داده نمی‌شوند.

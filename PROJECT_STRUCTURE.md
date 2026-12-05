# ساختار فعلی مخزن AlfaCodeNow

این سند نمای درختی ساختار فعلی مخزن در شاخه `main` را نشان می‌دهد. فایل فعال پوسته `Editor/index.html` است و `Editor/index2.html` فقط نسخه قدیمی و مرجع تاریخی است. پوسته فعال، محل اتصال خالی Header و Footer را در `Editor/index.html` تعریف می‌کند؛ محتوای آن‌ها از فایل‌های مستقل همان بخش بارگذاری می‌شود. ساختار HTML منوی راست در پوسته فعال داخل `Editor/index.html` قرار دارد.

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
│   ├── Account/
│   │   ├── index.html
│   │   ├── script.js
│   │   └── style.css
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
| Header | محتوای HTML از `Editor/Header/header.html` در `#app-header` بارگذاری می‌شود | موجود | موجود (`header.js`) |
| Footer | محتوای HTML از `Editor/Footer/footer.html` در `#app-footer` بارگذاری می‌شود | موجود | بارگذار مستقل موجود |
| Editor | در پوسته فعلی به `#app-main` متصل نیست | فایل‌های قبلی در مخزن حفظ شده‌اند | فایل‌های قبلی در مخزن حفظ شده‌اند |
| Preview | در پوسته فعلی نمایش داده نمی‌شود | پوشه مستقل فعلاً نگهدارنده است | منطق پیش‌نمایش در نسخه کاری قبلی بوده است |
| LeftMenu | قاب خالی در `Editor/index.html`؛ محتوای منو هنوز متصل نیست | موجود (`left-menu.css`) | دکمه هدر فعلاً فقط ظاهری است؛ Tree در نسخه کاری قبلی وجود دارد |
| RightMenu | ساختار HTML پوسته در `Editor/index.html` | موجود | موجود (`right-menu.js`) |

## نکات مهم درباره ساختار

- پوشهٔ `Editor/LeftMenu/` شامل استایل قاب منوی چپ و فایل‌های نمونهٔ HTML Tree Viewer است؛ Tree Viewer خودِ منوی سمت چپ نیست.
- ساختار HTML منوی راست در پوسته واردشده مستقیماً در `Editor/index.html` قرار دارد؛ فایل `right-menu.html` برای صفحاتی که هنوز از بارگذاری مستقل استفاده می‌کنند حفظ شده است.
- منطق تنظیمات رابط کاربری در `Editor/Settings/` نگهداری می‌شود.
- فایل‌های احراز هویت، ورود، خوش‌آمدگویی و موتور ویرایشگر، بخش‌های پشتیبان مستقل هستند و جزو شش بخش اصلی رابط کاربری محسوب نمی‌شوند.
- در پوسته فعال، `Editor/index.html` فقط محل اتصال `#app-header` و `#app-footer` را دارد؛ بارگذارهای مستقل، محتوای `header.html` و `footer.html` را در این محل‌ها قرار می‌دهند. صفحه Login مستقل است و Header و Footer مشترک را بارگذاری نمی‌کند.
- `header.js` محتوای `header.html` را در `#app-header` بارگذاری می‌کند و سپس منطق خروج و کنترل منوی راست را راه‌اندازی می‌کند. ماژول‌های Tree و Settings فقط هنگامی بارگذاری می‌شوند که عنصر `.workspace` در صفحه وجود داشته باشد؛ این عنصر در پوسته فعلی `Editor/index.html` وجود ندارد.
- فایل `index.html` ریشه ورودی مستقل Welcome است و Header، RightMenu یا Footer مشترک را بارگذاری نمی‌کند. صفحه Account از Header و منوی راست مشترک استفاده می‌کند؛ Login مستقل است.
- Welcome فقط محتوای مرکزی صفحه اول را ارائه می‌کند و دیگر هدر یا فوتر جداگانه ندارد.
- پوسته فعلی فقط شامل Header، Left Menu، فضای خالی MAIN، Right Menu و Footer است. انتقال تدریجی Editor، Preview، Tree، Settings و Account به MAIN در مراحل بعدی انجام می‌شود؛ تا آن زمان این قابلیت‌ها در پوسته فعلی نمایش داده نمی‌شوند.

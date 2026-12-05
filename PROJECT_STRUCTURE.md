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
│   │   └── left-menu.css
│   │
│   ├── Tree/                ⭐ بخش مستقل
│   │   ├── tree.html
│   │   ├── tree.css
│   │   └── tree.js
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
| LeftMenu | قاب منوی چپ در `Editor/index.html` | موجود (`left-menu.css`) | دکمه منوی چپ هنوز فقط ظاهری است |
| Tree | فایل مستقل در `Editor/Tree/tree.html` که داخل `#app-main` بارگذاری می‌شود | موجود (`tree.css`) | موجود (`tree.js`)؛ اتصال به Tools → Tree انجام شده و آزمایش دستی باقی است |
| RightMenu | ساختار HTML پوسته در `Editor/index.html` | موجود | موجود (`right-menu.js`) |

## نکات مهم درباره ساختار

- پوشهٔ `Editor/LeftMenu/` فقط شامل شیوه‌نامه قاب منوی چپ است؛ Tree Viewer یک بخش مستقل در `Editor/Tree/` است.
- ساختار HTML منوی راست در پوسته واردشده مستقیماً در `Editor/index.html` قرار دارد؛ فایل `right-menu.html` برای صفحاتی که هنوز از بارگذاری مستقل استفاده می‌کنند حفظ شده است.
- منطق تنظیمات رابط کاربری در `Editor/Settings/` نگهداری می‌شود.
- فایل‌های احراز هویت، ورود، خوش‌آمدگویی و موتور ویرایشگر، بخش‌های پشتیبان مستقل هستند و جزو شش بخش اصلی رابط کاربری محسوب نمی‌شوند.
- در پوسته فعال، `Editor/index.html` فقط محل اتصال `#app-header` و `#app-footer` را دارد؛ بارگذارهای مستقل، محتوای `header.html` و `footer.html` را در این محل‌ها قرار می‌دهند. صفحه Login مستقل است و Header و Footer مشترک را بارگذاری نمی‌کند.
- `header.js` محتوای `header.html` را در `#app-header` بارگذاری می‌کند و سپس منطق خروج، کنترل منوی راست و ماژول Tree را در صفحه اصلی Editor راه‌اندازی می‌کند. ماژول Tree پس از رویداد `alfa:open-tree` فایل HTML بخش را در `#app-main` قرار می‌دهد.
- فایل `index.html` ریشه ورودی مستقل Welcome است و Header، RightMenu یا Footer مشترک را بارگذاری نمی‌کند. صفحه Account از Header و منوی راست مشترک استفاده می‌کند؛ Login مستقل است.
- Welcome فقط محتوای مرکزی صفحه اول را ارائه می‌کند و دیگر هدر یا فوتر جداگانه ندارد.
- پوسته فعلی شامل Header، قاب Left Menu، فضای MAIN، Right Menu و Footer است. Tree به MAIN متصل شده است؛ انتقال Editor، Preview و Settings در مراحل بعدی انجام می‌شود؛ Account صفحه مستقلی دارد و در این پوسته نمایش داده نمی‌شود.

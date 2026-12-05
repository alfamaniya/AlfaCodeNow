# ساختار فعلی مخزن AlfaCodeNow

این سند نمای درختی ساختار فعلی مخزن در شاخه `main` را نشان می‌دهد. فایل فعال پوسته `Editor/index.html` است و `Editor/index2.html` فقط نسخه قدیمی و مرجع تاریخی است. پوسته فعال محل اتصال Header، دو منو، MAIN و Footer را تعریف می‌کند؛ HTML، CSS و JavaScript هر دو منو در پوشه اختصاصی خود نگهداری می‌شوند.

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
│   ├── Main/                ⭐ اندازه‌گذاری مشترک MAIN
│   │   └── main.css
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
│   │   ├── left-menu.html
│   │   ├── left-menu.css
│   │   └── left-menu.js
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
│   │   ├── account-view.html
│   │   ├── account-view.css
│   │   ├── account-view.js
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
| Editor | `editor.html` با `workspace.js` داخل `#app-main` بارگذاری می‌شود | موجود (`editor.css`) | موجود (`editor.js` و `workspace.js`)؛ مدیریت اسناد و اتصال محیط ویرایشگر |
| Preview | `preview.html` داخل پنل کاری Editor قرار می‌گیرد | موجود (`preview.css`) | رندر زنده HTML، CSS و JavaScript در iframe توسط `editor.js` |
| LeftMenu | موجود (`left-menu.html`) و در محل اتصال پوسته بارگذاری می‌شود | موجود (`left-menu.css`) | موجود (`left-menu.js`)؛ کنترل باز و بسته‌شدن و هماهنگی با منوی راست |
| Tree | فایل مستقل در `Editor/Tree/tree.html` که داخل `#app-main` بارگذاری می‌شود | موجود (`tree.css`) | موجود (`tree.js`)؛ اتصال به Tools → Tree انجام شده و آزمایش دستی باقی است |
| RightMenu | موجود (`right-menu.html`) و در محل اتصال پوسته بارگذاری می‌شود | موجود (`right-menu.css`) | موجود (`right-menu.js`)؛ کنترل باز و بسته‌شدن و هماهنگی با منوی چپ |
| Account view | موجود (`Account/account-view.html`) و داخل `#app-main` بارگذاری می‌شود | موجود (`Account/account-view.css`) | موجود (`Account/account-view.js`)؛ باز و بسته‌شدن با دکمه پروفایل هدر و حفظ نمای قبلی MAIN |

## نکات مهم درباره ساختار

- پوشهٔ `Editor/LeftMenu/` شامل HTML، CSS و JavaScript مستقل منوی چپ است؛ Tree Viewer یک بخش مستقل در `Editor/Tree/` است.
- ساختار HTML منوی راست از `Editor/RightMenu/right-menu.html` بارگذاری می‌شود؛ منطق منوی راست در صفحه Editor و Account مشترک است و حالت docked فقط در پوسته Editor فعال می‌شود.
- منطق تنظیمات رابط کاربری در `Editor/Settings/` نگهداری می‌شود.
- فایل‌های احراز هویت، ورود، خوش‌آمدگویی و موتور ویرایشگر، بخش‌های پشتیبان مستقل هستند و جزو شش بخش اصلی رابط کاربری محسوب نمی‌شوند.
- در پوسته فعال، `Editor/index.html` فقط محل اتصال `#app-header` و `#app-footer` را دارد؛ بارگذارهای مستقل، محتوای `header.html` و `footer.html` را در این محل‌ها قرار می‌دهند. صفحه Login مستقل است و Header و Footer مشترک را بارگذاری نمی‌کند.
- `header.js` محتوای `header.html` را در `#app-header` بارگذاری می‌کند و سپس منطق خروج، منوی راست، منوی چپ و ماژول Tree را در صفحه اصلی Editor راه‌اندازی می‌کند. ماژول Tree پس از رویداد `alfa:open-tree` فایل HTML بخش را در `#app-main` قرار می‌دهد.
- فایل `index.html` ریشه ورودی مستقل Welcome است و Header، RightMenu یا Footer مشترک را بارگذاری نمی‌کند. صفحه Account از Header و منوی راست مشترک استفاده می‌کند؛ Login مستقل است.
- Welcome فقط محتوای مرکزی صفحه اول را ارائه می‌کند و دیگر هدر یا فوتر جداگانه ندارد.
- پوسته فعلی شامل Header، قاب Left Menu، فضای MAIN، Right Menu و Footer است. Tree، محیط کاری Editor همراه با Preview و نمای Account داخل MAIN بارگذاری می‌شوند؛ نمای Account با دکمه پروفایل هدر باز می‌شود و محتوای قبلی MAIN هنگام باز و بسته‌کردن آن حفظ می‌شود. پنجره Settings هنوز به این پوسته متصل نشده است.

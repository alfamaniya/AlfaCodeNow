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

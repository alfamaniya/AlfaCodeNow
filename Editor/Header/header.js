async function hasValidSession() {
  try {
    const [{ createClient }, config] = await Promise.all([
      import("https://esm.sh/@supabase/supabase-js@2"),
      import("../Login/supabase-config.js?v=20261202-1")
    ]);
    const { SUPABASE_URL, SUPABASE_ANON_KEY } = config;
    const configured =
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("YOUR_") &&
      Boolean(SUPABASE_ANON_KEY) &&
      !SUPABASE_ANON_KEY.includes("YOUR_");
    if (!configured) return false;

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData.session) return false;

    const { data: userData, error: userError } = await supabase.auth.getUser();
    return !userError && userData.user?.id === sessionData.session.user.id;
  } catch (error) {
    console.warn("AlfaCodeNow header could not verify the current session:", error);
    return false;
  }
}

async function loadHeader() {
  try {
    const target = document.getElementById("app-header");
    let header = target?.querySelector("header.app-header");

    if (!header) {
      const response = await fetch(new URL("./header.html?v=20261205-5", import.meta.url));
      if (!response.ok) throw new Error("HTTP " + response.status);
      const template = document.createElement("template");
      template.innerHTML = (await response.text()).trim();
      header = template.content.querySelector("header.app-header");
      if (!header || template.content.children.length !== 1) {
        throw new Error("The header markup is invalid.");
      }
    }

    const editorPage = document.body.classList.contains("app-shell") || Boolean(document.querySelector(".workspace"));
    const accountPage = document.body.classList.contains("account-page");
    const authPage = document.body.classList.contains("auth-page");
    const signedInPublicPage = !editorPage && !accountPage && await hasValidSession();
    const authenticatedPage = editorPage || accountPage || signedInPublicPage;
    const showAccountActions = accountPage || signedInPublicPage;

    header.querySelector(".header-brand").href = authenticatedPage ? new URL("../index.html", import.meta.url).href : authPage ? "../../index.html" : "./index.html";
    header.querySelector(".header-auth-actions").hidden = authenticatedPage || authPage;
    header.querySelector(".header-auth-page-actions").hidden = !authPage || signedInPublicPage;
    header.querySelector(".header-workspace-actions").hidden = !editorPage;
    header.querySelector(".header-account-actions").hidden = !showAccountActions;
    header.querySelector(".header-menu-toggle").hidden = !authenticatedPage;
    const toolsGroup = header.querySelector(".header-tools-group");
    const toolsToggle = header.querySelector("#header-tools-toggle");
    const toolsSubmenu = header.querySelector("#header-tools-submenu");
    if (toolsGroup && toolsToggle && toolsSubmenu) {
      toolsGroup.hidden = !authenticatedPage;
      const closeToolsMenu = () => {
        toolsToggle.setAttribute("aria-expanded", "false");
        toolsGroup.classList.add("is-dismissed");
        toolsToggle.blur();
      };
      toolsToggle.addEventListener("click", () => {
        const isExpanded = toolsToggle.getAttribute("aria-expanded") === "true";
        if (isExpanded) {
          closeToolsMenu();
          return;
        }
        toolsGroup.classList.remove("is-dismissed");
        toolsToggle.setAttribute("aria-expanded", "true");
      });
      toolsGroup.addEventListener("mouseleave", () => {
        toolsGroup.classList.remove("is-dismissed");
      });
      document.addEventListener("alfa:close-tools-menu", closeToolsMenu);
      header.querySelector('[data-tool-action="tree"]')?.addEventListener("click", () => {
        closeToolsMenu();
        document.dispatchEvent(new Event("alfa:open-tree"));
      });
      document.addEventListener("click", event => {
        if (!toolsGroup.contains(event.target)) {
          closeToolsMenu();
          toolsToggle.blur();
        }
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && toolsToggle.getAttribute("aria-expanded") === "true") {
          closeToolsMenu();
          toolsToggle.focus();
        }
      });
    }
    header.classList.toggle("is-workspace-header", authenticatedPage);

    // Clear transient navigation UI before leaving or restoring this page.
    const closeTransientMenus = () => {
      document.dispatchEvent(new Event("alfa:close-left-menu"));
      document.dispatchEvent(new Event("alfa:close-right-menu"));
      document.dispatchEvent(new Event("alfa:close-tools-menu"));
    };
    window.addEventListener("pagehide", closeTransientMenus);
    window.addEventListener("pageshow", event => {
      if (event.persisted) closeTransientMenus();
    });

    if (target && header.parentElement !== target) target.replaceChildren(header);
    else if (!target && !header.isConnected) document.body.insertBefore(header, document.body.firstChild);

    const accountButton = header.querySelector("#header-account-toggle");
    if (editorPage && accountButton) {
      accountButton.addEventListener("click", async () => {
        try {
          await import("../Account/account-view.js?v=20261205-1");
          document.dispatchEvent(new Event("alfa:open-account"));
        } catch (error) {
          console.error("AlfaCodeNow Account view could not be initialized:", error);
        }
      });
    }

    if (!authenticatedPage) return;

    const featureModules = [
      "./Features/logout.js?v=20261203-3",
      "../RightMenu/right-menu.js?v=20261205-2"
    ];
    if (editorPage) {
      featureModules.push("../LeftMenu/left-menu.js?v=20261205-1");
      featureModules.push("../Tree/tree.js?v=20261205-2");
    }
    if (document.querySelector(".workspace")) {
      featureModules.push("../Settings/settings.js?v=20261203-2");
    }
    const results = await Promise.allSettled(featureModules.map(path => import(path)));
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error("AlfaCodeNow header feature could not be loaded (" + featureModules[index] + "):", result.reason);
      }
    });
  } catch (error) {
    console.error("AlfaCodeNow header could not be loaded:", error);
  }
}
await loadHeader();

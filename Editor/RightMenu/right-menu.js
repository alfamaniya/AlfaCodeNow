async function initializeRightMenu() {
  const toggleButton = document.getElementById("right-menu-toggle");
  if (!toggleButton) return;

  const dockedMenu = document.body.classList.contains("app-shell");
  let overlay = document.getElementById("right-menu-overlay");

  try {
    if (!overlay) {
      const response = await fetch(new URL("./right-menu.html?v=20261203-4", import.meta.url));
      if (!response.ok) throw new Error("HTTP " + response.status);
      const template = document.createElement("template");
      template.innerHTML = (await response.text()).trim();
      overlay = template.content.querySelector("#right-menu-overlay");
      if (!overlay || template.content.children.length !== 1) throw new Error("The right menu markup is invalid.");
      document.body.append(overlay);
    }

    overlay.querySelector('[data-navigation="dashboard"]')?.addEventListener("click", () => {
      window.location.assign(new URL("../index.html", import.meta.url).href);
    });

    overlay.querySelectorAll("[data-section]").forEach(link => {
      const section = link.dataset.section;
      if (["profile", "security", "preferences"].includes(section)) {
        link.href = new URL("../Account/index.html?section=" + encodeURIComponent(section), import.meta.url).href;
      }
    });

    const accountToggle = overlay.querySelector("#right-menu-account-toggle");
    const accountSubmenu = overlay.querySelector("#right-menu-account-submenu");
    const settingsToggle = overlay.querySelector("#right-menu-settings-toggle");
    const settingsSubmenu = overlay.querySelector("#right-menu-settings-submenu");
    const editorTools = overlay.querySelector(".right-menu-editor-tools");
    if (!document.querySelector(".workspace")) editorTools?.remove();

    const closeAccountSubmenu = () => {
      if (!accountToggle || !accountSubmenu) return;
      accountToggle.setAttribute("aria-expanded", "false");
      accountSubmenu.hidden = true;
    };
    const menuIsOpen = () => dockedMenu
      ? !document.body.classList.contains("right-menu-collapsed")
      : !overlay.hidden;

    const closeMenu = () => {
      if (!menuIsOpen()) return;
      if (dockedMenu) document.body.classList.add("right-menu-collapsed");
      else overlay.hidden = true;
      closeAccountSubmenu();
      if (settingsToggle && settingsSubmenu) {
        settingsToggle.setAttribute("aria-expanded", "false");
        settingsSubmenu.hidden = true;
      }
      toggleButton.setAttribute("aria-expanded", "false");
      toggleButton.setAttribute("aria-label", "Open navigation menu");
      toggleButton.focus();
    };
    const openMenu = () => {
      if (dockedMenu) document.body.classList.remove("right-menu-collapsed");
      else overlay.hidden = false;
      toggleButton.setAttribute("aria-expanded", "true");
      toggleButton.setAttribute("aria-label", "Close navigation menu");
      overlay.querySelector(".right-menu-button")?.focus();
    };

    if (dockedMenu) {
      toggleButton.setAttribute("aria-expanded", String(menuIsOpen()));
      toggleButton.setAttribute("aria-label", menuIsOpen() ? "Close navigation menu" : "Open navigation menu");
    }

    if (accountToggle && accountSubmenu) {
      accountToggle.addEventListener("click", () => {
        const expanded = accountToggle.getAttribute("aria-expanded") === "true";
        accountToggle.setAttribute("aria-expanded", String(!expanded));
        accountSubmenu.hidden = expanded;
      });
    }
    if (settingsToggle && settingsSubmenu) {
      settingsToggle.addEventListener("click", () => {
        const expanded = settingsToggle.getAttribute("aria-expanded") === "true";
        settingsToggle.setAttribute("aria-expanded", String(!expanded));
        settingsSubmenu.hidden = expanded;
      });
    }

    overlay.querySelector('[data-menu-action="tree"]')?.addEventListener("click", () => {
      closeMenu();
      document.dispatchEvent(new Event("alfa:open-tree"));
    });
    overlay.querySelector('[data-menu-action="open-settings"]')?.addEventListener("click", () => {
      closeMenu();
      document.dispatchEvent(new Event("alfa:open-settings"));
    });

    toggleButton.addEventListener("click", () => menuIsOpen() ? closeMenu() : openMenu());

    if (!dockedMenu) {
      overlay.addEventListener("click", event => {
        if (event.target === overlay) closeMenu();
      });
    }
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menuIsOpen()) closeMenu();
    });
  } catch (error) {
    console.error("AlfaCodeNow right menu could not be initialized:", error);
  }
}
initializeRightMenu();

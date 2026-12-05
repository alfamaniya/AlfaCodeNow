async function initializeRightMenu() {
  const toggleButton = document.getElementById("right-menu-toggle");
  if (!toggleButton) return;
  const editorShell = document.body.classList.contains("app-shell");
  const mount = document.getElementById("right-menu-mount");
  let overlay = document.getElementById("right-menu-overlay");

  try {
    if (!overlay) {
      const response = await fetch(new URL("./right-menu.html?v=20261205-1", import.meta.url));
      if (!response.ok) throw new Error("HTTP " + response.status);
      const template = document.createElement("template");
      template.innerHTML = (await response.text()).trim();
      overlay = template.content.querySelector("#right-menu-overlay");
      if (!overlay || template.content.children.length !== 1) throw new Error("The right menu markup is invalid.");
      if (editorShell && mount) mount.replaceChildren(overlay);
      else document.body.append(overlay);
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
    if (!document.querySelector(".workspace") && !editorShell) editorTools?.remove();

    const closeSubmenus = () => {
      if (accountToggle && accountSubmenu) {
        accountToggle.setAttribute("aria-expanded", "false");
        accountSubmenu.hidden = true;
      }
      if (settingsToggle && settingsSubmenu) {
        settingsToggle.setAttribute("aria-expanded", "false");
        settingsSubmenu.hidden = true;
      }
    };
    const menuIsOpen = () => editorShell
      ? document.body.classList.contains("right-menu-open")
      : !overlay.hidden;
    const closeMenu = ({ restoreFocus = false } = {}) => {
      if (editorShell) document.body.classList.remove("right-menu-open");
      overlay.hidden = true;
      closeSubmenus();
      toggleButton.setAttribute("aria-expanded", "false");
      toggleButton.setAttribute("aria-label", "Open navigation menu");
      if (restoreFocus) toggleButton.focus();
    };
    const openMenu = () => {
      if (editorShell) {
        document.dispatchEvent(new Event("alfa:close-left-menu"));
        document.body.classList.add("right-menu-open");
      }
      overlay.hidden = false;
      toggleButton.setAttribute("aria-expanded", "true");
      toggleButton.setAttribute("aria-label", "Close navigation menu");
      overlay.querySelector(".right-menu-button")?.focus();
    };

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

    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.setAttribute("aria-label", "Open navigation menu");
    toggleButton.addEventListener("click", () => menuIsOpen() ? closeMenu({ restoreFocus: true }) : openMenu());

    if (!editorShell) {
      overlay.addEventListener("click", event => {
        if (event.target === overlay) closeMenu({ restoreFocus: true });
      });
    } else {
      document.addEventListener("alfa:close-right-menu", () => closeMenu());
    }
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menuIsOpen()) closeMenu({ restoreFocus: true });
    });
  } catch (error) {
    console.error("AlfaCodeNow right menu could not be initialized:", error);
  }
}
initializeRightMenu();

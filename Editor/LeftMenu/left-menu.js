async function initializeLeftMenu() {
  const mount = document.getElementById("left-menu-mount");
  const toggleButton = document.getElementById("left-menu-toggle");
  if (!mount || !toggleButton) return;

  try {
    const response = await fetch(new URL("./left-menu.html?v=20261205-1", import.meta.url));
    if (!response.ok) throw new Error("HTTP " + response.status);
    const template = document.createElement("template");
    template.innerHTML = (await response.text()).trim();
    const menu = template.content.querySelector("#left-menu");
    if (!menu || template.content.children.length !== 1) throw new Error("The left menu markup is invalid.");
    mount.replaceChildren(menu);

    const isOpen = () => document.body.classList.contains("left-menu-open");
    const closeMenu = ({ restoreFocus = false } = {}) => {
      document.body.classList.remove("left-menu-open");
      toggleButton.setAttribute("aria-expanded", "false");
      toggleButton.setAttribute("aria-label", "Open workspace menu");
      if (restoreFocus) toggleButton.focus();
    };
    const openMenu = () => {
      document.dispatchEvent(new Event("alfa:close-right-menu"));
      document.body.classList.add("left-menu-open");
      toggleButton.setAttribute("aria-expanded", "true");
      toggleButton.setAttribute("aria-label", "Close workspace menu");
      menu.querySelector("a, button")?.focus();
    };

    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.setAttribute("aria-label", "Open workspace menu");
    toggleButton.addEventListener("click", () => isOpen() ? closeMenu({ restoreFocus: true }) : openMenu());
    document.addEventListener("alfa:close-left-menu", () => closeMenu());
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && isOpen()) closeMenu({ restoreFocus: true });
    });
  } catch (error) {
    console.error("AlfaCodeNow left menu could not be initialized:", error);
  }
}
initializeLeftMenu();

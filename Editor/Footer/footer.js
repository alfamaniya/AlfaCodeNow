async function loadFooter() {
  try {
    const target = document.getElementById("app-footer");
    if (!target || target.querySelector("footer.app-footer")) return;

    const response = await fetch(new URL("./footer.html", import.meta.url));
    if (!response.ok) throw new Error("HTTP " + response.status);
    const template = document.createElement("template");
    template.innerHTML = (await response.text()).trim();
    const footer = template.content.querySelector("footer.app-footer");
    if (!footer || template.content.children.length !== 1) {
      throw new Error("The footer markup is invalid.");
    }
    target.replaceChildren(footer);
  } catch (error) {
    console.error("AlfaCodeNow footer could not be loaded:", error);
  }
}
await loadFooter();

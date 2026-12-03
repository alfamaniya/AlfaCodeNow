async function loadHeader() {
  try {
    const response = await fetch(new URL("./header.html?v=20261203-3", import.meta.url));
    if (!response.ok) throw new Error("HTTP " + response.status);
    const markup = await response.text();
    const template = document.createElement("template");
    template.innerHTML = markup.trim();
    const header = template.content.querySelector("header.app-header");
    if (!header || template.content.children.length !== 1) {
      throw new Error("The header markup is invalid.");
    }

    const editorPage = Boolean(document.querySelector(".workspace"));
    const authPage = document.body.classList.contains("auth-page");
    header.querySelector(".header-brand").href = editorPage ? "../index.html" : authPage ? "../../index.html" : "./index.html";
    header.querySelector(".header-auth-actions").hidden = editorPage || authPage;
    header.querySelector(".header-auth-page-actions").hidden = !authPage;
    header.querySelector(".header-workspace-actions").hidden = !editorPage;
    header.querySelector(".header-menu-toggle").hidden = !editorPage;
    header.classList.toggle("is-workspace-header", editorPage);

    const target = document.getElementById("app-header");
    if (target) target.replaceChildren(header);
    else document.body.insertBefore(header, document.body.firstChild);

    if (!editorPage) return;

    const featureModules = [
      "./Features/logout.js?v=20261203-2",
      "../Settings/settings.js?v=20261203-1",
      "../LeftMenu/tree.js?v=20261203-1",
      "../RightMenu/right-menu.js?v=20261203-2"
    ];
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

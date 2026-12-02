(() => {
  const editorContainer = document.getElementById("editor");
  const languageTabs = document.querySelectorAll("[data-editor-language]");
  const themeToggle = document.getElementById("editor-theme-toggle");
  const toolbarStatus = document.getElementById("editor-toolbar-status");

  if (!editorContainer) {
    throw new Error("Editor container was not found.");
  }

  const engine = window.AlfaCodeNowEditor;

  if (!engine) {
    editorContainer.textContent = "CodeMirror Engine failed to load.";
    console.error("AlfaCodeNow Engine API is unavailable.");
    return;
  }

  const editorView = engine.createEditor({
    parent: editorContainer,
    doc: "",
    language: "html",
    theme: "dark"
  });

  window.alfaCodeNowEditor = editorView;

  let currentTheme = "dark";

  function showToolbarStatus(message) {
    if (toolbarStatus) toolbarStatus.textContent = message;
  }

  function selectLanguageTab(activeTab) {
    languageTabs.forEach((tab) => {
      const isActive = tab === activeTab;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });

    showToolbarStatus(activeTab.dataset.editorLanguage.toUpperCase() + " ready");
  }

  languageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      try {
        engine.setLanguage(editorView, tab.dataset.editorLanguage);
        selectLanguageTab(tab);
        editorView.focus();
      } catch (error) {
        showToolbarStatus("Could not change language.");
        console.error("AlfaCodeNow language change failed:", error);
      }
    });
  });

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = currentTheme === "dark" ? "light" : "dark";

      try {
        engine.setTheme(editorView, nextTheme);
        currentTheme = nextTheme;

        const nextLabel = currentTheme === "dark" ? "Light mode" : "Dark mode";
        const nextAction = currentTheme === "dark" ? "light" : "dark";
        themeToggle.textContent = nextLabel;
        themeToggle.setAttribute("aria-label", "Switch to " + nextAction + " theme");
        themeToggle.title = "Switch to " + nextAction + " theme";

        const activeTab = document.querySelector('[data-editor-language][aria-selected="true"]');
        showToolbarStatus((activeTab.dataset.editorLanguage.toUpperCase()) + " ready");
        editorView.focus();
      } catch (error) {
        showToolbarStatus("Could not change theme.");
        console.error("AlfaCodeNow theme change failed:", error);
      }
    });
  }
})();

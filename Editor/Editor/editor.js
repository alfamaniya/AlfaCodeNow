(() => {
  const editorContainer = document.getElementById("editor");
  const languageTabs = document.querySelectorAll("[data-editor-language]");
  const themeControl = document.getElementById("editor-theme");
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

  function showToolbarError(message) {
    if (toolbarStatus) toolbarStatus.textContent = message;
  }

  function selectLanguageTab(activeTab) {
    languageTabs.forEach((tab) => {
      const isActive = tab === activeTab;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });
  }

  languageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const language = tab.dataset.editorLanguage;

      try {
        engine.setLanguage(editorView, language);
        selectLanguageTab(tab);
        showToolbarError("");
        editorView.focus();
      } catch (error) {
        showToolbarError("Could not change language.");
        console.error("AlfaCodeNow language change failed:", error);
      }
    });
  });

  if (themeControl) {
    themeControl.addEventListener("change", () => {
      try {
        engine.setTheme(editorView, themeControl.value);
        showToolbarError("");
        editorView.focus();
      } catch (error) {
        themeControl.value = "dark";
        showToolbarError("Could not change theme.");
        console.error("AlfaCodeNow theme change failed:", error);
      }
    });
  }
})();

(() => {
  const editorContainer = document.getElementById("editor");
  const languageControl = document.getElementById("editor-language");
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

  if (languageControl) {
    languageControl.addEventListener("change", () => {
      try {
        engine.setLanguage(editorView, languageControl.value);
        showToolbarError("");
        editorView.focus();
      } catch (error) {
        languageControl.value = "html";
        showToolbarError("Could not change language.");
        console.error("AlfaCodeNow language change failed:", error);
      }
    });
  }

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

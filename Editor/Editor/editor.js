(() => {
  const editorContainer = document.getElementById("editor");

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
})();

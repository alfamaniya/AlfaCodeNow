(() => {
  const editorContainer = document.getElementById("editor");
  const tabsContainer = document.getElementById("document-tabs");
  const addDocumentButton = document.getElementById("document-add-button");
  const themeSwitch = document.getElementById("editor-theme-toggle");
  const undoButton = document.getElementById("editor-undo-button");
  const redoButton = document.getElementById("editor-redo-button");
  const languageSelect = document.getElementById("editor-language-select");
  const toolbarStatus = document.getElementById("editor-toolbar-status");
  const previewContainer = document.getElementById("preview");
  const demoContent = window.AlfaCodeNowDemoContent;
  const documentAPI = window.AlfaCodeNowDocuments;

  if (!editorContainer || !previewContainer || !tabsContainer || !addDocumentButton || !languageSelect) throw new Error("Editor workspace elements were not found.");
  const engine = window.AlfaCodeNowEditor;
  if (!engine || !documentAPI) {
    editorContainer.textContent = "The editor could not be initialized.";
    console.error("AlfaCodeNow Engine or Document Manager is unavailable.");
    return;
  }
  if (!demoContent) {
    editorContainer.textContent = "Demo content failed to load.";
    console.error("AlfaCodeNow demo content is unavailable.");
    return;
  }

  const initialDocuments = [
    { name: "index.html", language: "html", content: demoContent.html },
    { name: "styles.css", language: "css", content: demoContent.css },
    { name: "script.js", language: "javascript", content: demoContent.javascript }
  ];
  let currentTheme = "dark";
  document.body.dataset.theme = currentTheme;
  editorContainer.dataset.theme = currentTheme;
  let previewTimer = null;

  function showToolbarStatus(message) {
    if (toolbarStatus) toolbarStatus.textContent = message;
  }

  function updateHistoryControls() {
    if (undoButton) undoButton.disabled = !engine.canUndo(editorView);
    if (redoButton) redoButton.disabled = !engine.canRedo(editorView);
  }

  const editorView = engine.createEditor({
    parent: editorContainer, doc: initialDocuments[0].content,
    language: initialDocuments[0].language, theme: currentTheme
  });
  const documents = documentAPI.createDocumentManager({
    engine, view: editorView, initialDocuments, onChange: renderTabs
  });
  window.alfaCodeNowEditor = editorView;
  window.alfaCodeNowDocuments = documents;
  engine.onUpdate(editorView, updateHistoryControls);

  const previewFrame = document.createElement("iframe");
  previewFrame.className = "preview-frame";
  previewFrame.title = "Live code preview";
  previewFrame.setAttribute("sandbox", "allow-scripts");
  previewFrame.setAttribute("referrerpolicy", "no-referrer");
  previewContainer.replaceChildren(previewFrame);

  function getContentForLanguage(language) {
    const item = documents.list().find(document => document.language === language);
    return item ? item.content : "";
  }

  function updatePreview() {
    const html = getContentForLanguage("html");
    const css = getContentForLanguage("css");
    const javascript = getContentForLanguage("javascript");
    const safeJavaScript = JSON.stringify(javascript).replace(/</g, "\\u003c");
    previewFrame.srcdoc = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${css}</style>
</head>
<body>
  ${html}
  <script>
    try { (0, eval)(${safeJavaScript}); }
    catch (error) { console.error("Preview script error:", error); }
  </script>
</body>
</html>`;
  }

  function schedulePreview() {
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(updatePreview, 180);
  }

  function renderTabs() {
    const active = documents.getActive();
    if (!active) return;
    tabsContainer.replaceChildren();
    const openDocuments = documents.list();
    const tabCount = Math.max(openDocuments.length, 1);
    tabsContainer.style.setProperty("--document-tab-count", String(tabCount));
    tabsContainer.style.setProperty("--document-tab-width", `calc((100% - ${(tabCount - 1) * 3}px) / ${tabCount})`);
    openDocuments.forEach(item => {
      const tab = document.createElement("div");
      tab.className = "document-tab" + (item.id === active.id ? " is-active" : "");
      const label = document.createElement("button");
      label.className = "document-tab-label";
      label.type = "button";
      label.setAttribute("role", "tab");
      label.setAttribute("aria-selected", String(item.id === active.id));
      label.textContent = item.name;
      label.title = "Double-click to rename " + item.name;
      label.addEventListener("click", () => {
        try {
          documents.activate(item.id);
          editorView.focus();
        } catch (error) {
          showToolbarStatus("Could not open document.");
          console.error("Document activation failed:", error);
        }
      });
      label.addEventListener("dblclick", () => {
        const nextName = window.prompt("Rename file", item.name);
        if (nextName === null) return;
        try { documents.rename(item.id, nextName); }
        catch (error) { window.alert(error.message); }
      });
      const close = document.createElement("button");
      close.className = "document-tab-close";
      close.type = "button";
      close.textContent = "×";
      close.setAttribute("aria-label", "Close " + item.name);
      close.addEventListener("click", () => {
        try {
          documents.close(item.id, document => window.confirm(document.name + " has unsaved changes. Close it without saving?"));
        } catch (error) {
          showToolbarStatus("Could not close document.");
          console.error("Document close failed:", error);
        }
      });
      if (item.dirty) {
        const marker = document.createElement("span");
        marker.className = "document-tab-dirty";
        marker.setAttribute("aria-label", "Unsaved changes");
        marker.textContent = "●";
        tab.append(label, marker, close);
      } else {
        tab.append(label, close);
      }
      tabsContainer.appendChild(tab);
    });
    languageSelect.value = active.language;
    updateHistoryControls();
    showToolbarStatus(active.name + (active.dirty ? " · Unsaved" : " · No changes"));
    schedulePreview();
  }

  languageSelect.addEventListener("change", () => {
    const active = documents.getActive();
    try {
      documents.setLanguage(languageSelect.value, active.id);
      editorView.focus();
    } catch (error) {
      languageSelect.value = active.language;
      showToolbarStatus("Could not change language.");
      console.error("AlfaCodeNow language change failed:", error);
    }
  });

  if (undoButton) {
    undoButton.addEventListener("click", () => {
      if (engine.undo(editorView)) editorView.focus();
      updateHistoryControls();
    });
  }

  if (redoButton) {
    redoButton.addEventListener("click", () => {
      if (engine.redo(editorView)) editorView.focus();
      updateHistoryControls();
    });
  }

  addDocumentButton.addEventListener("click", () => {
    const name = window.prompt("New file name", "untitled.html");
    if (name === null) return;
    try {
      documents.create({ name, content: "" });
      editorView.focus();
    } catch (error) { window.alert(error.message); }
  });

  editorView.dom.addEventListener("input", () => {
    schedulePreview();
    updateHistoryControls();
  });
  editorView.dom.addEventListener("compositionend", () => {
    schedulePreview();
    updateHistoryControls();
  });
  editorView.dom.addEventListener("keyup", updateHistoryControls);

  if (themeSwitch) {
    themeSwitch.checked = currentTheme === "light";
    themeSwitch.addEventListener("change", () => {
      const nextTheme = themeSwitch.checked ? "light" : "dark";
      try {
        documents.setTheme(nextTheme);
        currentTheme = nextTheme;
        document.body.dataset.theme = currentTheme;
        editorContainer.dataset.theme = currentTheme;
        showToolbarStatus(documents.getActive().name + " · " + currentTheme.toUpperCase());
        editorView.focus();
      } catch (error) {
        themeSwitch.checked = currentTheme === "light";
        showToolbarStatus("Could not change theme.");
        console.error("AlfaCodeNow theme change failed:", error);
      }
    });
  }

  window.addEventListener("beforeunload", event => {
    if (!documents.list().some(item => item.dirty)) return;
    event.preventDefault();
    event.returnValue = "";
  });

  renderTabs();
  updatePreview();
})();

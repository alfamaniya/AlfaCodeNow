(() => {
  const editorContainer = document.getElementById("editor");
  const languageTabs = document.querySelectorAll("[data-editor-language]");
  const themeSwitch = document.getElementById("editor-theme-toggle");
  const toolbarStatus = document.getElementById("editor-toolbar-status");
  const previewContainer = document.getElementById("preview");
  const demoContent = window.AlfaCodeNowDemoContent;

  if (!editorContainer || !previewContainer) {
    throw new Error("Editor or preview container was not found.");
  }

  const engine = window.AlfaCodeNowEditor;

  if (!engine) {
    editorContainer.textContent = "CodeMirror Engine failed to load.";
    console.error("AlfaCodeNow Engine API is unavailable.");
    return;
  }

  if (!demoContent) {
    editorContainer.textContent = "Demo content failed to load.";
    console.error("AlfaCodeNow demo content is unavailable.");
    return;
  }

  const languages = ["html", "css", "javascript"];
  const editors = {};
  let activeLanguage = "html";
  let currentTheme = "dark";
  let previewTimer = null;

  function showToolbarStatus(message) {
    if (toolbarStatus) toolbarStatus.textContent = message;
  }

  languages.forEach((language) => {
    const documentPanel = document.createElement("div");
    documentPanel.className = "editor-document";
    documentPanel.id = "editor-document-" + language;
    documentPanel.setAttribute("role", "tabpanel");
    documentPanel.setAttribute("aria-labelledby", "editor-tab-" + language);
    documentPanel.hidden = language !== activeLanguage;
    editorContainer.appendChild(documentPanel);

    editors[language] = {
      panel: documentPanel,
      view: engine.createEditor({
        parent: documentPanel,
        doc: demoContent[language] || "",
        language,
        theme: currentTheme
      })
    };
  });

  window.alfaCodeNowEditor = editors.html.view;

  const previewFrame = document.createElement("iframe");
  previewFrame.className = "preview-frame";
  previewFrame.title = "Live code preview";
  previewFrame.setAttribute("sandbox", "allow-scripts");
  previewFrame.setAttribute("referrerpolicy", "no-referrer");
  previewContainer.replaceChildren(previewFrame);

  function updatePreview() {
    const html = engine.getValue(editors.html.view);
    const css = engine.getValue(editors.css.view);
    const javascript = engine.getValue(editors.javascript.view);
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
    try {
      (0, eval)(${safeJavaScript});
    } catch (error) {
      console.error("Preview script error:", error);
    }
  <\/script>
</body>
</html>`;
  }

  function schedulePreview() {
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(updatePreview, 180);
  }

  function selectLanguageTab(activeTab) {
    activeLanguage = activeTab.dataset.editorLanguage;

    languageTabs.forEach((tab) => {
      const isActive = tab === activeTab;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });

    languages.forEach((language) => {
      editors[language].panel.hidden = language !== activeLanguage;
    });

    const activeEditor = editors[activeLanguage].view;
    activeEditor.requestMeasure();
    window.alfaCodeNowEditor = activeEditor;
    showToolbarStatus(activeLanguage.toUpperCase() + " ready");
    activeEditor.focus();
  }

  languageTabs.forEach((tab) => {
    tab.setAttribute("aria-controls", "editor-document-" + tab.dataset.editorLanguage);
    tab.addEventListener("click", () => {
      try {
        selectLanguageTab(tab);
      } catch (error) {
        showToolbarStatus("Could not change language.");
        console.error("AlfaCodeNow language change failed:", error);
      }
    });
  });

  editorContainer.addEventListener("input", () => {
    showToolbarStatus(activeLanguage.toUpperCase() + " · Editing");
    schedulePreview();
  });
  editorContainer.addEventListener("compositionend", schedulePreview);

  if (themeSwitch) {
    themeSwitch.checked = false;

    themeSwitch.addEventListener("change", () => {
      const nextTheme = themeSwitch.checked ? "light" : "dark";

      try {
        if (typeof engine.setTheme !== "function") {
          throw new Error("Engine theme API is unavailable.");
        }

        languages.forEach((language) => {
          engine.setTheme(editors[language].view, nextTheme);
        });

        currentTheme = nextTheme;
        editorContainer.dataset.theme = currentTheme;
        showToolbarStatus(activeLanguage.toUpperCase() + " · " + currentTheme.toUpperCase());
        editors[activeLanguage].view.focus();
      } catch (error) {
        themeSwitch.checked = currentTheme === "light";
        showToolbarStatus("Could not change theme.");
        console.error("AlfaCodeNow theme change failed:", error);
      }
    });
  }

  updatePreview();
})();
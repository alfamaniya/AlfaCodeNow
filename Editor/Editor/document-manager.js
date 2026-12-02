(() => {
  function languageFromName(name, fallback = "javascript") {
    const extension = String(name).toLowerCase().split(".").pop();
    if (extension === "html" || extension === "htm") return "html";
    if (extension === "css") return "css";
    if (extension === "js" || extension === "mjs" || extension === "cjs") return "javascript";
    return fallback;
  }

  function createDocumentManager({ engine, view, initialDocuments = [], onChange = () => {} }) {
    if (!engine || !view) throw new TypeError("An Engine API and editor view are required.");
    for (const method of ["createDocumentState", "getDocumentState", "setDocumentState", "getValue", "onChange", "setLanguage", "setTheme"]) {
      if (typeof engine[method] !== "function") throw new Error("Missing Engine API: " + method);
    }
    if (!Array.isArray(initialDocuments) || initialDocuments.length === 0) throw new TypeError("At least one initial document is required.");

    const documents = new Map();
    let activeId = null;
    let nextId = 1;

    function notify(type, document) {
      onChange({ type, document: document || null, activeDocument: getActive(), documents: list() });
    }

    function makeDocument({ id, name, language, content = "", savedContent, state }) {
      const normalizedName = String(name || "").trim();
      if (!normalizedName) throw new Error("Document name cannot be empty.");
      if ([...documents.values()].some(item => item.name.toLowerCase() === normalizedName.toLowerCase())) throw new Error("A document with this name already exists.");
      const text = String(content ?? "");
      const baseline = savedContent === undefined ? text : String(savedContent);
      const model = {
        id: id || "document-" + nextId++,
        name: normalizedName,
        language: language || languageFromName(normalizedName),
        content: text,
        savedContent: baseline,
        dirty: text !== baseline,
        updatedAt: Date.now(),
        state,
        scrollTop: 0
      };
      documents.set(model.id, model);
      return model;
    }

    const first = initialDocuments[0];
    makeDocument({ ...first, state: engine.getDocumentState(view) });
    for (const item of initialDocuments.slice(1)) {
      const language = item.language || languageFromName(item.name);
      const state = engine.createDocumentState(view, { doc: item.content || "", language, theme: item.theme || "dark" });
      makeDocument({ ...item, language, state });
    }
    activeId = documents.keys().next().value;

    function getActive() {
      const item = documents.get(activeId);
      return item ? { ...item, state: undefined } : null;
    }

    function list() {
      return [...documents.values()].map(item => ({ ...item, state: undefined }));
    }

    function captureActive() {
      const active = documents.get(activeId);
      if (!active) return;
      active.content = engine.getValue(view);
      active.dirty = active.content !== active.savedContent;
      active.state = engine.getDocumentState(view);
      if (view.scrollDOM) active.scrollTop = view.scrollDOM.scrollTop;
    }

    function activate(id) {
      const target = documents.get(id);
      if (!target) throw new Error("Document not found.");
      if (id === activeId) return getActive();
      captureActive();
      engine.setDocumentState(view, target.state);
      activeId = id;
      if (view.scrollDOM) view.scrollDOM.scrollTop = target.scrollTop;
      notify("activate", target);
      return getActive();
    }

    function create({ name, content = "", language } = {}) {
      const normalizedName = String(name || "").trim();
      const selectedLanguage = language || languageFromName(normalizedName);
      const state = engine.createDocumentState(view, { doc: String(content ?? ""), language: selectedLanguage });
      const item = makeDocument({ name: normalizedName, language: selectedLanguage, content, savedContent: "", state });
      activate(item.id);
      notify("create", item);
      return getActive();
    }

    function rename(id, nextName) {
      const item = documents.get(id);
      if (!item) throw new Error("Document not found.");
      const normalizedName = String(nextName || "").trim();
      if (!normalizedName) throw new Error("Document name cannot be empty.");
      if ([...documents.values()].some(other => other.id !== id && other.name.toLowerCase() === normalizedName.toLowerCase())) throw new Error("A document with this name already exists.");
      const nextLanguage = languageFromName(normalizedName, item.language);
      if (nextLanguage !== item.language) {
        const previousId = activeId;
        if (activeId !== id) activate(id);
        engine.setLanguage(view, nextLanguage);
        item.state = engine.getDocumentState(view);
        item.language = nextLanguage;
        if (previousId !== id) activate(previousId);
      }
      item.name = normalizedName;
      item.updatedAt = Date.now();
      notify("rename", item);
      return { ...item, state: undefined };
    }

    function close(id, confirmClose = () => true) {
      const item = documents.get(id);
      if (!item) return false;
      if (activeId === id) captureActive();
      if (item.dirty && !confirmClose({ ...item, state: undefined })) return false;
      const ids = [...documents.keys()];
      const index = ids.indexOf(id);
      const wasActive = activeId === id;
      documents.delete(id);

      if (wasActive) {
        if (documents.size === 0) {
          const replacementState = engine.createDocumentState(view, { doc: "", language: "html" });
          engine.setDocumentState(view, replacementState);
          const replacement = makeDocument({ name: "untitled.html", language: "html", content: "", savedContent: "", state: replacementState });
          activeId = replacement.id;
        } else {
          const nextId = ids[index + 1] && documents.has(ids[index + 1]) ? ids[index + 1] : ids[index - 1];
          activeId = null;
          activate(nextId);
        }
      }
      notify("close", item);
      return true;
    }

    function updateActiveContent(value) {
      const item = documents.get(activeId);
      if (!item) return;
      item.content = String(value ?? "");
      item.dirty = item.content !== item.savedContent;
      item.updatedAt = Date.now();
      notify("change", item);
    }

    function markSaved(id = activeId) {
      const item = documents.get(id);
      if (!item) return false;
      if (id === activeId) item.content = engine.getValue(view);
      item.savedContent = item.content;
      item.dirty = false;
      notify("saved-baseline", item);
      return true;
    }

    function setLanguage(language, id = activeId) {
      if (!["html", "css", "javascript"].includes(language)) {
        throw new Error("Unsupported document language: " + language);
      }
      const item = documents.get(id);
      if (!item) throw new Error("Document not found.");
      const extensionByLanguage = { html: "html", css: "css", javascript: "js" };
      const lastDot = item.name.lastIndexOf(".");
      const baseName = lastDot > 0 ? item.name.slice(0, lastDot) : item.name;
      const nextName = baseName + "." + extensionByLanguage[language];
      if ([...documents.values()].some(other => other.id !== id && other.name.toLowerCase() === nextName.toLowerCase())) {
        throw new Error("A document with this name already exists.");
      }
      const previousId = activeId;
      if (activeId !== id) activate(id);
      engine.setLanguage(view, language);
      item.language = language;
      item.name = nextName;
      item.state = engine.getDocumentState(view);
      item.updatedAt = Date.now();
      if (previousId !== id) activate(previousId);
      notify("language", item);
      return { ...item, state: undefined };
    }

    function setTheme(theme) {
      const restoreId = activeId;
      for (const id of documents.keys()) {
        if (activeId !== id) activate(id);
        engine.setTheme(view, theme);
        captureActive();
      }
      if (restoreId && activeId !== restoreId) activate(restoreId);
      return true;
    }

    const unsubscribe = engine.onChange(view, value => updateActiveContent(value));
    return {
      list, getActive, create, activate, rename, close, markSaved, setLanguage, setTheme,
      destroy() { unsubscribe(); }
    };
  }

  const api = { createDocumentManager, languageFromName };
  if (typeof window !== "undefined") window.AlfaCodeNowDocuments = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();

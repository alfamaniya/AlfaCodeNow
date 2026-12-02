import { basicSetup, EditorView } from "codemirror";
import { EditorState, Compartment, ChangeSet } from "@codemirror/state";

import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";

import { oneDark } from "@codemirror/theme-one-dark";
import {
  setDiagnostics as applyDiagnostics,
  diagnosticCount,
  forEachDiagnostic
} from "@codemirror/lint";
import { MergeView } from "@codemirror/merge";
import {
  collab,
  sendableUpdates,
  receiveUpdates,
  getSyncedVersion,
  getClientID
} from "@codemirror/collab";

// Supported languages
const languages = {
  html,
  css,
  javascript,
  js: javascript
};

// Language extension
function languageExtension(language) {
  const selectedLanguage = languages[language];

  if (!selectedLanguage) {
    throw new Error(`Unsupported language: ${language}`);
  }

  return selectedLanguage();
}

// Light theme
const lightTheme = EditorView.theme({
  "&": {
    color: "#24292f",
    backgroundColor: "#ffffff"
  },
  ".cm-content": {
    caretColor: "#0969da"
  },
  ".cm-cursor": {
    borderLeftColor: "#0969da"
  },
  ".cm-selectionBackground": {
    backgroundColor: "#add6ff"
  },
  "&.cm-focused .cm-selectionBackground": {
    backgroundColor: "#add6ff"
  },
  ".cm-gutters": {
    backgroundColor: "#f6f8fa",
    color: "#656d76",
    border: "none"
  },
  ".cm-activeLine": {
    backgroundColor: "#f0f3f6"
  },
  ".cm-activeLineGutter": {
    backgroundColor: "#eaeef2"
  }
}, { dark: false });

// Theme extension
function themeExtension(theme) {
  return theme === "light" ? lightTheme : oneDark;
}

// Store editor and document-state configurations
const editorConfigurations = new WeakMap();
const documentStateConfigurations = new WeakMap();

function createConfiguredDocumentState({
  view,
  doc,
  language,
  theme,
  extensions
}) {
  const languageConfig = new Compartment();
  const themeConfig = new Compartment();
  const state = EditorState.create({
    doc,
    extensions: [
      basicSetup,
      languageConfig.of(languageExtension(language)),
      themeConfig.of(themeExtension(theme)),
      EditorView.lineWrapping,
      EditorView.updateListener.of(update => {
        const stateConfig = documentStateConfigurations.get(update.startState);
        if (stateConfig) {
          documentStateConfigurations.set(update.state, stateConfig);
        }

        if (!update.docChanged) return;

        for (const listener of [...editorConfigurations.get(view).changeListeners]) {
          try {
            listener(update.state.doc.toString(), view, update);
          } catch (error) {
            console.error("Engine onChange callback failed:", error);
          }
        }
      }),
      ...extensions
    ]
  });

  documentStateConfigurations.set(state, {
    owner: view,
    languageConfig,
    themeConfig,
    language,
    theme
  });

  return state;
}

// Create editor
function createEditor({
  parent,
  doc = "",
  language = "html",
  theme = "dark",
  extensions = []
}) {
  if (!parent) {
    throw new Error("An editor parent element is required.");
  }

  const view = new EditorView({ parent });
  editorConfigurations.set(view, {
    changeListeners: new Set(),
    extensions
  });

  const state = createConfiguredDocumentState({
    view,
    doc,
    language,
    theme,
    extensions
  });
  view.setState(state);

  return view;
}

// Create an independent document state for an Engine editor
function createDocumentState(view, {
  doc = "",
  language,
  theme
} = {}) {
  const config = editorConfigurations.get(view);

  if (!config) {
    throw new Error("Editor configuration not found.");
  }

  const currentStateConfig = documentStateConfigurations.get(view.state);
  if (!currentStateConfig || currentStateConfig.owner !== view) {
    throw new Error("Current document state does not belong to this editor.");
  }

  return createConfiguredDocumentState({
    view,
    doc: String(doc ?? ""),
    language: language ?? currentStateConfig.language,
    theme: theme ?? currentStateConfig.theme,
    extensions: config.extensions
  });
}

// Get the active document state
function getDocumentState(view) {
  if (!editorConfigurations.has(view)) {
    throw new Error("Editor configuration not found.");
  }

  return view.state;
}

// Switch the editor to a previously created document state
function setDocumentState(view, state) {
  if (!editorConfigurations.has(view)) {
    throw new Error("Editor configuration not found.");
  }

  const stateConfig = documentStateConfigurations.get(state);
  if (!stateConfig || stateConfig.owner !== view) {
    throw new Error("Document state was not created for this editor.");
  }

  view.setState(state);
}

// Change editor language
function setLanguage(view, language) {
  if (!editorConfigurations.has(view)) {
    throw new Error("Editor configuration not found.");
  }

  const stateConfig = documentStateConfigurations.get(view.state);
  if (!stateConfig) {
    throw new Error("Document state configuration not found.");
  }

  view.dispatch({
    effects: stateConfig.languageConfig.reconfigure(
      languageExtension(language)
    )
  });
  stateConfig.language = language;
}

// Change editor theme
function setTheme(view, theme) {
  if (!editorConfigurations.has(view)) {
    throw new Error("Editor configuration not found.");
  }

  const stateConfig = documentStateConfigurations.get(view.state);
  if (!stateConfig) {
    throw new Error("Document state configuration not found.");
  }

  view.dispatch({
    effects: stateConfig.themeConfig.reconfigure(
      themeExtension(theme)
    )
  });
  stateConfig.theme = theme;
}

// Subscribe to document changes
function onChange(view, callback) {
  const config = editorConfigurations.get(view);

  if (!config) {
    throw new Error("Editor configuration not found.");
  }

  if (typeof callback !== "function") {
    throw new TypeError("onChange callback must be a function.");
  }

  const listener = (value, currentView, update) => {
    callback(value, currentView, update);
  };

  config.changeListeners.add(listener);

  let active = true;

  return function unsubscribe() {
    if (!active) return;
    active = false;
    config.changeListeners.delete(listener);
  };
}

// Read editor content
function getValue(view) {
  return view.state.doc.toString();
}

// Replace editor content
function setValue(view, value) {
  const content = String(value ?? "");

  view.dispatch({
    changes: {
      from: 0,
      to: view.state.doc.length,
      insert: content
    }
  });
}

// Apply diagnostics
function setEditorDiagnostics(view, diagnostics = []) {
  view.dispatch(
    applyDiagnostics(view.state, diagnostics)
  );
}

// Clear diagnostics
function clearDiagnostics(view) {
  view.dispatch(
    applyDiagnostics(view.state, [])
  );
}

function getDiagnosticCount(view) {
  return diagnosticCount(view.state);
}

function getEditorDiagnostics(view) {
  const diagnostics = [];
  forEachDiagnostic(view.state, diagnostic => {
    diagnostics.push(diagnostic);
  });
  return diagnostics;
}

// Create code comparison view
function createMergeView({
  parent,
  original = "",
  modified = "",
  language = "javascript",
  theme = "dark"
}) {
  if (!parent) {
    throw new Error("A merge view parent element is required.");
  }

  return new MergeView({
    a: {
      doc: original,
      extensions: [
        basicSetup,
        languageExtension(language),
        themeExtension(theme)
      ]
    },
    b: {
      doc: modified,
      extensions: [
        basicSetup,
        languageExtension(language),
        themeExtension(theme)
      ]
    },
    parent,
    revertControls: true
  });
}

// Collaboration extension
function createCollabExtension(startVersion = 0) {
  return collab({ startVersion });
}

function getSendableUpdates(view) {
  return sendableUpdates(view.state).map(({ clientID, changes }) => ({
    clientID,
    changes: changes.toJSON()
  }));
}

function getCollabPayload(view) {
  return {
    version: getSyncedVersion(view.state),
    updates: getSendableUpdates(view)
  };
}

function applyRemoteUpdates(view, updates = []) {
  const normalizedUpdates = updates.map(update => ({
    ...update,
    changes: Array.isArray(update.changes)
      ? ChangeSet.fromJSON(update.changes)
      : update.changes
  }));

  view.dispatch(
    receiveUpdates(view.state, normalizedUpdates)
  );
}

function getCollabVersion(view) {
  return getSyncedVersion(view.state);
}

function getCollabClientID(view) {
  return getClientID(view.state);
}

// Public API
export {
  createEditor,
  createDocumentState,
  getDocumentState,
  setDocumentState,
  setLanguage,
  setTheme,
  onChange,
  getValue,
  setValue,
  setEditorDiagnostics,
  clearDiagnostics,
  getDiagnosticCount,
  getEditorDiagnostics,
  createMergeView,
  createCollabExtension,
  getSendableUpdates,
  getCollabPayload,
  applyRemoteUpdates,
  getCollabVersion,
  getCollabClientID
};

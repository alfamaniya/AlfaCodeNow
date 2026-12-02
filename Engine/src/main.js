import { basicSetup, EditorView } from "codemirror";
import { Compartment, ChangeSet } from "@codemirror/state";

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

// Store editor configurations
const editorConfigurations = new WeakMap();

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

  const languageConfig = new Compartment();
  const themeConfig = new Compartment();
  const changeListeners = new Set();

  const view = new EditorView({
    parent,
    doc,
    extensions: [
      basicSetup,
      languageConfig.of(languageExtension(language)),
      themeConfig.of(themeExtension(theme)),
      EditorView.lineWrapping,
      EditorView.updateListener.of(update => {
        if (!update.docChanged) return;

        for (const listener of [...changeListeners]) {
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

  editorConfigurations.set(view, {
    languageConfig,
    themeConfig,
    changeListeners
  });

  return view;
}

// Change editor language
function setLanguage(view, language) {
  const config = editorConfigurations.get(view);

  if (!config) {
    throw new Error("Editor configuration not found.");
  }

  view.dispatch({
    effects: config.languageConfig.reconfigure(
      languageExtension(language)
    )
  });
}

// Change editor theme
function setTheme(view, theme) {
  const config = editorConfigurations.get(view);

  if (!config) {
    throw new Error("Editor configuration not found.");
  }

  view.dispatch({
    effects: config.themeConfig.reconfigure(
      themeExtension(theme)
    )
  });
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

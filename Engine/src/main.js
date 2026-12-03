import { basicSetup, EditorView } from "codemirror";
import { undo as runUndo, redo as runRedo, undoDepth, redoDepth } from "@codemirror/commands";
import { EditorState, EditorSelection, Compartment, ChangeSet } from "@codemirror/state";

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
  if (theme !== "light" && theme !== "dark") {
    throw new Error(`Unsupported theme: ${theme}`);
  }
  return theme === "light" ? lightTheme : oneDark;
}

// Store editor and document-state configurations
const editorConfigurations = new WeakMap();
const documentStateConfigurations = new WeakMap();
const mergeViewInstances = new WeakSet();

function getEditorConfiguration(view) {
  const config = editorConfigurations.get(view);
  if (!config) {
    throw new TypeError("Expected an active EditorView created by this Engine.");
  }
  return config;
}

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
        const editorConfig = editorConfigurations.get(view);
        for (const listener of [...editorConfig.updateListeners]) {
          try { listener(update, view); }
          catch (error) { console.error("Engine onUpdate callback failed:", error); }
        }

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
  editorConfigurations.get(view).documentStates.add(state);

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
  if (!Array.isArray(extensions)) {
    throw new TypeError("Editor extensions must be an array.");
  }

  // Validate configuration before allocating an EditorView.
  languageExtension(language);
  themeExtension(theme);

  const view = new EditorView({ parent });
  editorConfigurations.set(view, {
    changeListeners: new Set(),
    updateListeners: new Set(),
    documentStates: new Set(),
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
  const config = getEditorConfiguration(view);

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
  getEditorConfiguration(view);

  return view.state;
}

// Switch the editor to a previously created document state
function setDocumentState(view, state) {
  getEditorConfiguration(view);

  const stateConfig = documentStateConfigurations.get(state);
  if (!stateConfig || stateConfig.owner !== view) {
    throw new Error("Document state was not created for this editor.");
  }

  view.setState(state);
}

// Change editor language
function setLanguage(view, language) {
  getEditorConfiguration(view);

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
  getEditorConfiguration(view);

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
  const config = getEditorConfiguration(view);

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

// Subscribe to all editor state updates, including edits and document switches.
function onUpdate(view, callback) {
  const config = getEditorConfiguration(view);
  if (typeof callback !== "function") throw new TypeError("onUpdate callback must be a function.");
  config.updateListeners.add(callback);
  let active = true;
  return function unsubscribe() {
    if (!active) return;
    active = false;
    config.updateListeners.delete(callback);
  };
}

// Undo or redo the active document while keeping its history in EditorState.
function undo(view) {
  getEditorConfiguration(view);
  return runUndo(view);
}

function redo(view) {
  getEditorConfiguration(view);
  return runRedo(view);
}

function canUndo(view) {
  getEditorConfiguration(view);
  return undoDepth(view.state) > 0;
}

function canRedo(view) {
  getEditorConfiguration(view);
  return redoDepth(view.state) > 0;
}

// Read editor content
function getValue(view) {
  getEditorConfiguration(view);
  return view.state.doc.toString();
}

// Replace editor content
function setValue(view, value) {
  getEditorConfiguration(view);
  const content = String(value ?? "");

  view.dispatch({
    changes: {
      from: 0,
      to: view.state.doc.length,
      insert: content
    }
  });
}


// Read the current primary selection as a JSON-serializable value.
function getSelection(view) {
  getEditorConfiguration(view);
  return view.state.selection.toJSON();
}

// Restore a selection previously returned by getSelection, or set a cursor/range.
function setSelection(view, selection) {
  getEditorConfiguration(view);
  if (!selection || typeof selection !== "object") {
    throw new TypeError("Selection must be an object.");
  }

  const selectionJSON = Number.isInteger(selection.anchor) && Number.isInteger(selection.head)
    ? { ranges: [{ anchor: selection.anchor, head: selection.head }], main: 0 }
    : selection;

  let parsedSelection;
  try {
    parsedSelection = EditorSelection.fromJSON(selectionJSON);
  } catch (error) {
    throw new TypeError("Selection is invalid.", { cause: error });
  }

  const documentLength = view.state.doc.length;
  for (const range of parsedSelection.ranges) {
    if (range.anchor < 0 || range.anchor > documentLength ||
        range.head < 0 || range.head > documentLength) {
      throw new RangeError("Selection position is outside the document.");
    }
  }

  view.dispatch({ selection: parsedSelection });
}

// Move keyboard focus into the editor.
function focusEditor(view) {
  getEditorConfiguration(view);
  view.focus();
}

// Scroll a document offset into view without changing the selection.
function scrollToPosition(view, position, options = {}) {
  getEditorConfiguration(view);
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Scroll options must be an object.");
  }
  if (!Number.isInteger(position) || position < 0 || position > view.state.doc.length) {
    throw new RangeError("Scroll position must be a valid document offset.");
  }
  view.dispatch({
    effects: EditorView.scrollIntoView(position, {
      y: options.y === "start" || options.y === "end" ? options.y : "center",
      x: options.x === "start" || options.x === "end" ? options.x : "nearest"
    })
  });
}

// Release an Engine-owned editor and its subscriptions. Safe to call once only.
function destroyEditor(view) {
  const config = getEditorConfiguration(view);
  config.changeListeners.clear();
  config.updateListeners.clear();
  for (const state of config.documentStates) {
    documentStateConfigurations.delete(state);
  }
  config.documentStates.clear();
  editorConfigurations.delete(view);
  view.destroy();
}

// Release an Engine-owned comparison view.
function destroyMergeView(mergeView) {
  if (!mergeViewInstances.has(mergeView)) {
    throw new TypeError("Expected a MergeView created by this Engine.");
  }
  mergeViewInstances.delete(mergeView);
  mergeView.destroy();
}

// Apply diagnostics
function setEditorDiagnostics(view, diagnostics = []) {
  getEditorConfiguration(view);
  if (!Array.isArray(diagnostics)) {
    throw new TypeError("Diagnostics must be an array.");
  }
  view.dispatch(
    applyDiagnostics(view.state, diagnostics)
  );
}

// Clear diagnostics
function clearDiagnostics(view) {
  getEditorConfiguration(view);
  view.dispatch(
    applyDiagnostics(view.state, [])
  );
}

function getDiagnosticCount(view) {
  getEditorConfiguration(view);
  return diagnosticCount(view.state);
}

function getEditorDiagnostics(view) {
  getEditorConfiguration(view);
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

  const mergeView = new MergeView({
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
  mergeViewInstances.add(mergeView);
  return mergeView;
}

// Collaboration extension
function createCollabExtension(startVersion = 0) {
  if (!Number.isInteger(startVersion) || startVersion < 0) {
    throw new RangeError("Collaboration start version must be a non-negative integer.");
  }
  return collab({ startVersion });
}

function getSendableUpdates(view) {
  getEditorConfiguration(view);
  return sendableUpdates(view.state).map(({ clientID, changes }) => ({
    clientID,
    changes: changes.toJSON()
  }));
}

function getCollabPayload(view) {
  getEditorConfiguration(view);
  return {
    version: getSyncedVersion(view.state),
    updates: getSendableUpdates(view)
  };
}

function applyRemoteUpdates(view, updates = []) {
  getEditorConfiguration(view);
  if (!Array.isArray(updates)) {
    throw new TypeError("Collaboration updates must be an array.");
  }
  const normalizedUpdates = updates.map(update => {
    if (!update || typeof update !== "object" ||
        typeof update.clientID !== "string" ||
        (!Array.isArray(update.changes) && !(update.changes instanceof ChangeSet))) {
      throw new TypeError("Each collaboration update must include a clientID and valid changes.");
    }

    let changes = update.changes;
    if (Array.isArray(changes)) {
      try {
        changes = ChangeSet.fromJSON(changes);
      } catch (error) {
        throw new TypeError("Collaboration update changes are invalid.", { cause: error });
      }
    }

    return { ...update, changes };
  });

  view.dispatch(
    receiveUpdates(view.state, normalizedUpdates)
  );
}

function getCollabVersion(view) {
  getEditorConfiguration(view);
  return getSyncedVersion(view.state);
}

function getCollabClientID(view) {
  getEditorConfiguration(view);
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
  getSelection,
  setSelection,
  focusEditor,
  scrollToPosition,
  destroyEditor,
  destroyMergeView,
  getValue,
  setValue,
  undo,
  redo,
  canUndo,
  canRedo,
  onUpdate,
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

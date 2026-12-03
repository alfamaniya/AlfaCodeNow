const test = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");

const dom = new JSDOM(
  "<!doctype html><html><body><div id=\"editor-one\"></div><div id=\"editor-two\"></div></body></html>",
  { pretendToBeVisual: true }
);

global.window = dom.window;
global.document = dom.window.document;
global.MutationObserver = dom.window.MutationObserver;
global.DOMRect = dom.window.DOMRect;
global.Range = dom.window.Range;
global.Node = dom.window.Node;
global.Element = dom.window.Element;
global.HTMLElement = dom.window.HTMLElement;
global.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
global.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
global.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
Object.defineProperty(global, "navigator", {
  configurable: true,
  value: dom.window.navigator
});

const engine = require("../dist/codemirror.cjs");

test("document states keep content, selection, language settings and undo history independent", () => {
  const view = engine.createEditor({
    parent: document.getElementById("editor-one"),
    doc: "first",
    language: "html",
    theme: "dark"
  });
  const otherView = engine.createEditor({
    parent: document.getElementById("editor-two"),
    doc: "other"
  });

  try {
    engine.setValue(view, "first edited");
    view.dispatch({ selection: { anchor: 3 } });
    const firstState = engine.getDocumentState(view);
    assert.equal(engine.canUndo(view), true);

    const secondState = engine.createDocumentState(view, {
      doc: "second",
      language: "css",
      theme: "light"
    });

    engine.setDocumentState(view, secondState);
    assert.equal(engine.getValue(view), "second");
    assert.equal(engine.canUndo(view), false);

    engine.setValue(view, "second edited");
    const updatedSecondState = engine.getDocumentState(view);

    engine.setDocumentState(view, firstState);
    assert.equal(engine.getValue(view), "first edited");
    assert.equal(engine.canUndo(view), true);
    assert.equal(view.state.selection.main.anchor, 3);
    assert.equal(engine.undo(view), true);
    assert.equal(engine.getValue(view), "first");
    assert.equal(engine.canRedo(view), true);

    engine.setDocumentState(view, updatedSecondState);
    assert.equal(engine.getValue(view), "second edited");
    assert.equal(engine.canUndo(view), true);
    assert.equal(engine.canRedo(view), false);

    assert.throws(
      () => engine.setDocumentState(otherView, firstState),
      /Document state was not created for this editor/
    );
    assert.throws(
      () => engine.setDocumentState(view, {}),
      /Document state was not created for this editor/
    );
  } finally {
    view.destroy();
    otherView.destroy();
    dom.window.close();
  }
});

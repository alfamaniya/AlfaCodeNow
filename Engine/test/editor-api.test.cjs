const test = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");

const dom = new JSDOM(
  "<!doctype html><html><body><div id=\"editor-one\"></div><div id=\"merge-one\"></div></body></html>",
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

test("selection API round-trips cursor and range selections", () => {
  const view = engine.createEditor({
    parent: document.getElementById("editor-one"),
    doc: "alpha beta"
  });

  try {
    engine.setSelection(view, { ranges: [{ anchor: 2, head: 7 }], main: 0 });
    assert.deepEqual(engine.getSelection(view), {
      ranges: [{ anchor: 2, head: 7 }],
      main: 0
    });
    engine.setSelection(view, { anchor: 4, head: 4 });
    assert.equal(engine.getSelection(view).ranges[0].head, 4);
    assert.throws(() => engine.setSelection(view, { anchor: 99, head: 99 }), RangeError);
    assert.throws(() => engine.setSelection(view, { anchor: 99 }), TypeError);
    assert.throws(() => engine.setSelection(view, null), TypeError);
  } finally {
    engine.destroyEditor(view);
  }
});

test("focus, scroll and editor destruction validate lifecycle", () => {
  const view = engine.createEditor({
    parent: document.getElementById("editor-one"),
    doc: "line one\nline two"
  });

  engine.focusEditor(view);
  assert.throws(() => engine.scrollToPosition(view, -1), RangeError);
  assert.throws(() => engine.scrollToPosition(view, 100), RangeError);
  assert.doesNotThrow(() => engine.scrollToPosition(view, 4));
  assert.doesNotThrow(() => engine.destroyEditor(view));
  assert.throws(() => engine.getValue(view), TypeError);
  assert.throws(() => engine.focusEditor(view), TypeError);
});

test("change subscriptions remain independent and unsubscribe safely", () => {
  const view = engine.createEditor({
    parent: document.getElementById("editor-one"),
    doc: ""
  });
  let firstCalls = 0;
  let secondCalls = 0;
  const callback = () => { firstCalls += 1; };
  const unsubscribeFirst = engine.onChange(view, callback);
  const unsubscribeSecond = engine.onChange(view, () => { secondCalls += 1; });

  engine.setValue(view, "one");
  unsubscribeFirst();
  unsubscribeFirst();
  engine.setValue(view, "two");

  assert.equal(firstCalls, 1);
  assert.equal(secondCalls, 2);
  engine.destroyEditor(view);
  unsubscribeSecond();
  assert.throws(() => engine.onChange(view, callback), TypeError);
});

test("undo and redo APIs update the active document history and notify toolbar listeners", () => {
  const view = engine.createEditor({
    parent: document.getElementById("editor-one"),
    doc: "before"
  });

  let updateCount = 0;
  const unsubscribeUpdates = engine.onUpdate(view, () => { updateCount += 1; });

  try {
    assert.equal(engine.canUndo(view), false);
    assert.equal(engine.canRedo(view), false);

    engine.setValue(view, "after");
    assert.equal(engine.canUndo(view), true);
    assert.equal(engine.canRedo(view), false);

    assert.equal(engine.undo(view), true);
    assert.equal(engine.getValue(view), "before");
    assert.equal(engine.canUndo(view), false);
    assert.equal(engine.canRedo(view), true);

    assert.equal(engine.redo(view), true);
    assert.equal(engine.getValue(view), "after");
    assert.equal(engine.canRedo(view), false);
    assert.equal(engine.undo(view), true);
    assert.equal(engine.getValue(view), "before");
    assert.ok(updateCount >= 3);
    assert.throws(() => engine.onUpdate(view, null), TypeError);
  } finally {
    unsubscribeUpdates();
    engine.destroyEditor(view);
  }
});

test("merge views can only be destroyed through their owning Engine", () => {
  const mergeView = engine.createMergeView({
    parent: document.getElementById("merge-one"),
    original: "before",
    modified: "after"
  });

  assert.doesNotThrow(() => engine.destroyMergeView(mergeView));
  assert.throws(() => engine.destroyMergeView(mergeView), TypeError);
  assert.throws(() => engine.destroyMergeView({ destroy() {} }), TypeError);
});

test("language and theme APIs reject invalid configuration and destroyed views", () => {
  const view = engine.createEditor({
    parent: document.getElementById("editor-one"),
    doc: "safe",
    language: "html",
    theme: "dark"
  });
  const state = engine.getDocumentState(view);

  assert.throws(() => engine.setLanguage(view, "python"), /Unsupported language/);
  assert.throws(() => engine.setTheme(view, "solarized"), /Unsupported theme/);
  assert.throws(() => engine.createEditor({
    parent: document.getElementById("editor-one"),
    language: "python"
  }), /Unsupported language/);
  assert.throws(() => engine.createEditor({
    parent: document.getElementById("editor-one"),
    theme: "solarized"
  }), /Unsupported theme/);

  engine.destroyEditor(view);
  assert.throws(() => engine.setLanguage(view, "html"), TypeError);
  assert.throws(() => engine.setTheme(view, "dark"), TypeError);
  assert.throws(() => engine.setDocumentState(view, state), TypeError);
});

test("collaboration extension validates its initial version", () => {
  assert.doesNotThrow(() => engine.createCollabExtension(0));
  assert.doesNotThrow(() => engine.createCollabExtension(3));
  assert.throws(() => engine.createCollabExtension(-1), RangeError);
  assert.throws(() => engine.createCollabExtension(1.5), RangeError);
});

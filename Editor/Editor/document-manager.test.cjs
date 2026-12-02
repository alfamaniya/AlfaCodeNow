const test = require("node:test");
const assert = require("node:assert/strict");
const { createDocumentManager, languageFromName } = require("./document-manager.js");

function createFakeEngine() {
  const view = { state: null, scrollDOM: { scrollTop: 0 } };
  const listeners = new Set();
  const engine = {
    getDocumentState(target) { return target.state; },
    createDocumentState(target, { doc = "", language = "html", theme = target.state?.theme || "dark" } = {}) { return { doc, language, theme, history: [] }; },
    setDocumentState(target, state) { target.state = state; },
    setLanguage(target, language) { target.state = { ...target.state, language }; },
    setTheme(target, theme) { target.state = { ...target.state, theme }; },
    getValue(target) { return target.state.doc; },
    onChange(target, callback) { listeners.add(callback); return () => listeners.delete(callback); },
    emit(value) { view.state.doc = value; for (const listener of [...listeners]) listener(value, view, {}); }
  };
  view.state = { doc: "<h1>Hi</h1>", language: "html", theme: "dark", history: [] };
  return { engine, view, emit: value => engine.emit(value) };
}

test("detects language from supported extensions", () => {
  assert.equal(languageFromName("page.html"), "html");
  assert.equal(languageFromName("site.css"), "css");
  assert.equal(languageFromName("app.js"), "javascript");
});

test("documents preserve independent content when switching", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "index.html", language: "html", content: "<h1>Hi</h1>" },
    { name: "styles.css", language: "css", content: "body { color: red; }" }
  ] });
  const [html, css] = manager.list();
  fake.emit("<h1>Changed</h1>");
  manager.activate(css.id);
  assert.equal(fake.engine.getValue(fake.view), "body { color: red; }");
  manager.activate(html.id);
  assert.equal(fake.engine.getValue(fake.view), "<h1>Changed</h1>");
  assert.equal(manager.getActive().dirty, true);
  manager.destroy();
});

test("keeps content, language, selection, and history isolated across tabs", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "index.html", language: "html", content: "<h1>Initial</h1>" },
    { name: "styles.css", language: "css", content: "body { color: red; }" }
  ] });
  const [html, css] = manager.list();

  fake.view.state.selection = { anchor: 4, head: 4 };
  fake.view.state.history.push("html-edit");
  fake.emit("<h1>Updated HTML</h1>");

  manager.activate(css.id);
  assert.equal(fake.engine.getValue(fake.view), "body { color: red; }");
  assert.equal(fake.view.state.language, "css");
  assert.deepEqual(fake.view.state.history, []);
  fake.view.state.selection = { anchor: 6, head: 6 };
  fake.view.state.history.push("css-edit");
  fake.emit("body { color: blue; }");

  manager.setLanguage("javascript", css.id);
  assert.equal(manager.getActive().name, "styles.js");
  assert.equal(fake.view.state.language, "javascript");

  manager.activate(html.id);
  assert.equal(fake.engine.getValue(fake.view), "<h1>Updated HTML</h1>");
  assert.equal(fake.view.state.language, "html");
  assert.deepEqual(fake.view.state.selection, { anchor: 4, head: 4 });
  assert.deepEqual(fake.view.state.history, ["html-edit"]);

  manager.activate(css.id);
  assert.equal(fake.engine.getValue(fake.view), "body { color: blue; }");
  assert.equal(fake.view.state.language, "javascript");
  assert.deepEqual(fake.view.state.selection, { anchor: 6, head: 6 });
  assert.deepEqual(fake.view.state.history, ["css-edit"]);

  manager.destroy();
});

test("creates, renames and closes documents", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "index.html", language: "html", content: "" }
  ] });
  const created = manager.create({ name: "theme.css", content: "body{}" });
  assert.equal(created.language, "css");
  assert.equal(created.dirty, true);
  manager.rename(created.id, "theme.js");
  assert.equal(manager.getActive().language, "javascript");
  manager.setTheme("light");
  assert.equal(fake.view.state.theme, "light");
  assert.equal(manager.close(created.id), true);
  assert.equal(manager.getActive().name, "index.html");
  manager.destroy();
});


test("applies the selected theme to every open tab and new documents", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "index.html", language: "html", content: "<h1>Hi</h1>" },
    { name: "styles.css", language: "css", content: "body { color: red; }" }
  ] });
  const [html, css] = manager.list();

  manager.setTheme("light");
  assert.equal(fake.view.state.theme, "light");

  manager.activate(css.id);
  assert.equal(fake.view.state.theme, "light");

  const created = manager.create({ name: "app.js", content: "const ready = true;" });
  assert.equal(created.name, "app.js");
  assert.equal(fake.view.state.theme, "light");

  manager.activate(html.id);
  assert.equal(fake.view.state.theme, "light");
  manager.setTheme("dark");

  for (const item of manager.list()) {
    manager.activate(item.id);
    assert.equal(fake.view.state.theme, "dark");
  }

  manager.destroy();
});

test("keeps a dirty document open when close is cancelled", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "index.html", language: "html", content: "" }
  ] });
  fake.emit("unsaved");
  assert.equal(manager.close(manager.getActive().id, () => false), false);
  assert.equal(manager.list().length, 1);
  manager.destroy();
});

test("closing the final document creates a clean replacement tab", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "only.html", language: "html", content: "" }
  ] });
  const only = manager.getActive();
  assert.equal(manager.close(only.id), true);
  assert.equal(manager.list().length, 1);
  assert.equal(manager.getActive().name, "untitled.html");
  assert.equal(fake.engine.getValue(fake.view), "");
  manager.destroy();
});


test("sets language for one document and restores it when switching tabs", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "index.html", language: "html", content: "<h1>Hi</h1>" },
    { name: "styles.css", language: "css", content: "body { color: red; }" }
  ] });
  const [html, css] = manager.list();

  manager.setLanguage("javascript", html.id);
  assert.equal(manager.getActive().language, "javascript");
  assert.equal(manager.getActive().name, "index.js");
  assert.equal(fake.view.state.language, "javascript");

  manager.activate(css.id);
  assert.equal(manager.getActive().language, "css");
  assert.equal(fake.view.state.language, "css");

  manager.activate(html.id);
  assert.equal(manager.getActive().language, "javascript");
  assert.equal(fake.view.state.language, "javascript");

  assert.throws(() => manager.setLanguage("python", html.id), /Unsupported document language/);
  manager.destroy();
});


test("rejects language changes that would collide with another file name", () => {
  const fake = createFakeEngine();
  const manager = createDocumentManager({ engine: fake.engine, view: fake.view, initialDocuments: [
    { name: "index.html", language: "html", content: "<h1>Hi</h1>" },
    { name: "index.js", language: "javascript", content: "const ready = true;" }
  ] });
  const [html] = manager.list();

  assert.throws(() => manager.setLanguage("javascript", html.id), /already exists/);
  assert.equal(manager.getActive().name, "index.html");
  assert.equal(manager.getActive().language, "html");
  assert.equal(fake.view.state.language, "html");
  manager.destroy();
});

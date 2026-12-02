const statusElement = document.getElementById("status");
const languageSelect = document.getElementById("language");
const themeSelect = document.getElementById("theme");
const outputElement = document.getElementById("output");

const engine = window.AlfaCodeNowEditor;

if (!engine) {
  statusElement.textContent = "Engine failed to load.";
  statusElement.style.color = "#f85149";
  throw new Error("AlfaCodeNow Engine API not found.");
}

const editor = engine.createEditor({
  parent: document.getElementById("editor"),
  doc: "<h1>Hello AlfaCodeNow</h1>\n<p>CodeMirror Engine is running.</p>",
  language: "html",
  theme: "dark"
});

statusElement.textContent = "Engine loaded successfully.";

languageSelect.addEventListener("change", () => {
  engine.setLanguage(editor, languageSelect.value);
});

themeSelect.addEventListener("change", () => {
  engine.setTheme(editor, themeSelect.value);
});

document.getElementById("showContent").addEventListener("click", () => {
  outputElement.textContent = engine.getValue(editor);
});

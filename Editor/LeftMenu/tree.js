const REPOSITORY = "alfamaniya/AlfaCodeNow";
const BRANCH = "main";
const TREE_API_URL = `https://api.github.com/repos/${REPOSITORY}/git/trees/${BRANCH}?recursive=1`;
const RAW_FILE_BASE = `https://raw.githubusercontent.com/${REPOSITORY}/${BRANCH}/`;

const overlay = document.getElementById("tree-overlay");
const openButton = document.getElementById("open-tree-button");
const closeButton = document.getElementById("tree-close-button");
const fileSelect = document.getElementById("tree-file-select");
const refreshButton = document.getElementById("tree-refresh-button");
const status = document.getElementById("tree-status");
const treeContent = document.getElementById("tree-content");

let htmlFiles = [];
let hasLoadedFileList = false;

function setStatus(message) {
  status.textContent = message;
}

function createEmptyMessage(message) {
  const paragraph = document.createElement("p");
  paragraph.className = "tree-empty";
  paragraph.textContent = message;
  treeContent.replaceChildren(paragraph);
}

function createElementLabel(element, isOpen = false) {
  const row = document.createElement("span");
  row.className = "tree-item-row";

  const disclosure = document.createElement("span");
  disclosure.className = "tree-disclosure";
  disclosure.setAttribute("aria-hidden", "true");
  disclosure.textContent = element.children.length ? (isOpen ? "▾" : "▸") : "•";

  const tag = document.createElement("code");
  tag.className = "tree-tag";
  tag.textContent = `<${element.tagName.toLowerCase()}`;

  const attributes = document.createElement("span");
  attributes.className = "tree-attributes";
  const className = element.getAttribute("class");
  const elementId = element.getAttribute("id");
  const visibleAttributes = [];

  if (className !== null) visibleAttributes.push(`class="${className}"`);
  if (elementId !== null) visibleAttributes.push(`id="${elementId}"`);

  attributes.textContent = visibleAttributes.length
    ? ` ${visibleAttributes.join(" ")}`
    : "";

  const closing = document.createElement("code");
  closing.className = "tree-tag";
  closing.textContent = ">";

  row.append(disclosure, tag, attributes, closing);
  return row;
}

function buildElementNode(element, isRoot = false) {
  const item = document.createElement("li");
  item.className = "tree-item";

  const childElements = Array.from(element.children);
  if (!childElements.length) {
    item.append(createElementLabel(element));
    return item;
  }

  const details = document.createElement("details");
  details.open = isRoot;
  const summary = document.createElement("summary");
  summary.className = "tree-item-summary";
  summary.append(createElementLabel(element, isRoot));
  details.append(summary);

  const childList = document.createElement("ul");
  childList.className = "tree-list";
  childElements.forEach(child => {
    childList.append(buildElementNode(child));
  });
  details.append(childList);
  item.append(details);

  details.addEventListener("toggle", () => {
    const disclosure = summary.querySelector(".tree-disclosure");
    if (disclosure) disclosure.textContent = details.open ? "▾" : "▸";
  });

  return item;
}

function renderDocumentTree(markup) {
  const parsedDocument = new DOMParser().parseFromString(markup, "text/html");
  const rootElement = parsedDocument.documentElement;

  if (!rootElement) {
    createEmptyMessage("No HTML elements were found in this file.");
    setStatus("The selected file does not contain a readable HTML structure.");
    return;
  }

  const rootList = document.createElement("ul");
  rootList.className = "tree-list tree-root";
  rootList.append(buildElementNode(rootElement, true));
  treeContent.replaceChildren(rootList);

  const count = parsedDocument.querySelectorAll("*").length;
  setStatus(`${count} HTML elements in ${fileSelect.value}`);
}

async function loadHtmlFile(path) {
  if (!path) {
    createEmptyMessage("Choose an HTML file to view its structure.");
    setStatus("No file selected.");
    return;
  }

  setStatus(`Loading ${path}...`);
  createEmptyMessage("Loading HTML structure...");

  try {
    const response = await fetch(RAW_FILE_BASE + path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const markup = await response.text();
    renderDocumentTree(markup);
  } catch (error) {
    console.error("HTML Tree Viewer could not load the selected file:", error);
    createEmptyMessage("The HTML file could not be loaded. Please try again.");
    setStatus("Could not load this file from GitHub.");
  }
}

async function loadHtmlFileList() {
  setStatus("Loading HTML file list from GitHub...");
  createEmptyMessage("Reading repository structure...");

  try {
    const response = await fetch(TREE_API_URL, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const repositoryTree = await response.json();
    htmlFiles = repositoryTree.tree
      .filter(entry => entry.type === "blob" && /\.html?$/i.test(entry.path))
      .map(entry => entry.path)
      .sort((a, b) => a.localeCompare(b));

    if (!htmlFiles.length) {
      createEmptyMessage("No HTML files were found in the repository.");
      setStatus("No HTML files available.");
      return;
    }

    fileSelect.replaceChildren();
    htmlFiles.forEach(path => {
      const option = document.createElement("option");
      option.value = path;
      option.textContent = path;
      fileSelect.append(option);
    });

    hasLoadedFileList = true;
    const preferredFile = htmlFiles.includes("Editor/index.html")
      ? "Editor/index.html"
      : htmlFiles[0];
    fileSelect.value = preferredFile;
    await loadHtmlFile(preferredFile);
  } catch (error) {
    console.error("HTML Tree Viewer could not load the repository file list:", error);
    createEmptyMessage("The repository file list could not be loaded. Please try again.");
    setStatus("Could not read the HTML file list from GitHub.");
  }
}

function openTree() {
  overlay.hidden = false;
  document.body.classList.add("tree-is-open");

  if (!hasLoadedFileList) {
    loadHtmlFileList();
  }
}

function closeTree() {
  overlay.hidden = true;
  document.body.classList.remove("tree-is-open");
  openButton?.focus();
}

openButton?.addEventListener("click", openTree);
closeButton?.addEventListener("click", closeTree);
fileSelect?.addEventListener("change", () => loadHtmlFile(fileSelect.value));
refreshButton?.addEventListener("click", async () => {
  hasLoadedFileList = false;
  await loadHtmlFileList();
});

overlay?.addEventListener("click", event => {
  if (event.target === overlay) closeTree();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && overlay && !overlay.hidden) closeTree();
});

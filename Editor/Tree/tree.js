const REPOSITORY = "alfamaniya/AlfaCodeNow";
const BRANCH = "main";
const TREE_API_URL = `https://api.github.com/repos/${REPOSITORY}/git/trees/${BRANCH}?recursive=1`;
const RAW_FILE_BASE = `https://raw.githubusercontent.com/${REPOSITORY}/${BRANCH}/`;
const TREE_MARKUP_URL = new URL("./tree.html?v=20261205-1", import.meta.url);

const main = document.getElementById("app-main");
let htmlFiles = [];
let hasLoadedFileList = false;
let isOpeningTree = false;

function setStatus(status, message) {
  if (status) status.textContent = message;
}

function createEmptyMessage(treeContent, message) {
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

  attributes.textContent = visibleAttributes.length ? ` ${visibleAttributes.join(" ")}` : "";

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
  childElements.forEach(child => childList.append(buildElementNode(child)));
  details.append(childList);
  item.append(details);

  details.addEventListener("toggle", () => {
    const disclosure = summary.querySelector(".tree-disclosure");
    if (disclosure) disclosure.textContent = details.open ? "▾" : "▸";
  });

  return item;
}

function renderDocumentTree(markup, fileSelect, status, treeContent) {
  const parsedDocument = new DOMParser().parseFromString(markup, "text/html");
  const rootElement = parsedDocument.documentElement;

  if (!rootElement) {
    createEmptyMessage(treeContent, "No HTML elements were found in this file.");
    setStatus(status, "The selected file does not contain a readable HTML structure.");
    return;
  }

  const rootList = document.createElement("ul");
  rootList.className = "tree-list tree-root";
  rootList.append(buildElementNode(rootElement, true));
  treeContent.replaceChildren(rootList);

  const count = parsedDocument.querySelectorAll("*").length;
  setStatus(status, `${count} HTML elements in ${fileSelect.value}`);
}

async function loadHtmlFile(path, fileSelect, status, treeContent) {
  if (!path) {
    createEmptyMessage(treeContent, "Choose an HTML file to view its structure.");
    setStatus(status, "No file selected.");
    return;
  }

  setStatus(status, `Loading ${path}...`);
  createEmptyMessage(treeContent, "Loading HTML structure...");

  try {
    const response = await fetch(RAW_FILE_BASE + path);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    renderDocumentTree(await response.text(), fileSelect, status, treeContent);
  } catch (error) {
    console.error("HTML Tree Viewer could not load the selected file:", error);
    createEmptyMessage(treeContent, "The HTML file could not be loaded. Please try again.");
    setStatus(status, "Could not load this file from GitHub.");
  }
}

async function loadHtmlFileList(fileSelect, status, treeContent) {
  setStatus(status, "Loading HTML file list from GitHub...");
  createEmptyMessage(treeContent, "Reading repository structure...");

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
      createEmptyMessage(treeContent, "No HTML files were found in the repository.");
      setStatus(status, "No HTML files available.");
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
    const preferredFile = htmlFiles.includes("Editor/index.html") ? "Editor/index.html" : htmlFiles[0];
    fileSelect.value = preferredFile;
    await loadHtmlFile(preferredFile, fileSelect, status, treeContent);
  } catch (error) {
    console.error("HTML Tree Viewer could not load the repository file list:", error);
    createEmptyMessage(treeContent, "The repository file list could not be loaded. Please try again.");
    setStatus(status, "Could not read the HTML file list from GitHub.");
  }
}

async function openTree() {
  if (!main || isOpeningTree) return;
  isOpeningTree = true;

  try {
    let panel = main.querySelector(".tree-panel");
    if (!panel) {
      const response = await fetch(TREE_MARKUP_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const template = document.createElement("template");
      template.innerHTML = (await response.text()).trim();
      panel = template.content.querySelector(".tree-panel");
      if (!panel || template.content.children.length !== 1) {
        throw new Error("The Tree feature markup is invalid.");
      }
      main.replaceChildren(panel);
      hasLoadedFileList = false;
    }

    const fileSelect = panel.querySelector("#tree-file-select");
    const refreshButton = panel.querySelector("#tree-refresh-button");
    const closeButton = panel.querySelector("#tree-close-button");
    const status = panel.querySelector("#tree-status");
    const treeContent = panel.querySelector("#tree-content");

    if (!panel.dataset.initialized) {
      fileSelect.addEventListener("change", () => {
        loadHtmlFile(fileSelect.value, fileSelect, status, treeContent);
      });
      refreshButton.addEventListener("click", async () => {
        hasLoadedFileList = false;
        await loadHtmlFileList(fileSelect, status, treeContent);
      });
      closeButton.addEventListener("click", () => {
        main.replaceChildren();
        document.dispatchEvent(new Event("alfa:main-cleared"));
      });
      panel.dataset.initialized = "true";
    }

    if (!hasLoadedFileList) {
      await loadHtmlFileList(fileSelect, status, treeContent);
    }
    main.focus({ preventScroll: true });
  } catch (error) {
    console.error("HTML Tree Viewer could not open:", error);
    main.textContent = "The Tree feature could not be loaded. Please try again.";
  } finally {
    isOpeningTree = false;
  }
}

document.addEventListener("alfa:open-tree", openTree);

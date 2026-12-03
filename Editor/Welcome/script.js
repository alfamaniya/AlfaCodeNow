async function loadWelcome() {
  const target = document.getElementById("welcome-content");
  if (!target) return;
  try {
    const response = await fetch(new URL("./index.html", import.meta.url));
    if (!response.ok) throw new Error("HTTP " + response.status);
    target.innerHTML = await response.text();
    initializeWelcome();
  } catch (error) {
    console.error("AlfaCodeNow welcome content could not be loaded:", error);
    target.textContent = "The welcome page could not be loaded. Please reload the page.";
  }
}
function initializeWelcome() {
  const toast = document.getElementById("toast");
  const folderInput = document.getElementById("folderInput");
  let toastTimer;
  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3200);
  }
  function createStarterFile() {
    const fileName = window.prompt("Name your new HTML file:", "index.html");
    if (fileName === null) return;
    const safeName = fileName.trim().replace(/[\\/:*?"<>|]+/g, "-");
    if (!safeName) { notify("Please enter a valid file name."); return; }
    const finalName = safeName.toLowerCase().endsWith(".html") ? safeName : safeName + ".html";
    const starter = [
      "<!doctype html>", '<html lang="en">', "<head>",
      '  <meta charset="UTF-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      "  <title>My New Page</title>", "</head>", "<body>",
      "  <h1>Hello, world!</h1>", "</body>", "</html>", ""
    ].join("\n");
    const url = URL.createObjectURL(new Blob([starter], { type: "text/html;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = finalName;
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    notify(finalName + " is ready to use.");
  }
  function openFolderPicker() {
    if (!folderInput) return;
    if (!("webkitdirectory" in document.createElement("input"))) {
      notify("Folder selection is not supported by this browser. Please use a desktop browser.");
      return;
    }
    folderInput.click();
  }
  document.getElementById("newFileButton")?.addEventListener("click", createStarterFile);
  document.getElementById("cardNewFile")?.addEventListener("click", createStarterFile);
  document.getElementById("openFolderButton")?.addEventListener("click", openFolderPicker);
  document.getElementById("cardOpenFolder")?.addEventListener("click", openFolderPicker);
  folderInput?.addEventListener("change", () => {
    const files = Array.from(folderInput.files || []);
    if (!files.length) return;
    const folderName = (files[0].webkitRelativePath || files[0].name).split("/")[0];
    notify('Selected "' + folderName + '" with ' + files.length + " file(s).");
  });
  document.getElementById("cardClone")?.addEventListener("click", () => {
    const repository = window.prompt("Enter the Git repository URL:");
    if (repository === null || !repository.trim()) return;
    notify("Repository URL saved for this session: " + repository.trim());
  });
}
await loadWelcome();

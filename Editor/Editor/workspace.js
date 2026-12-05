// Mount the editor and preview markup into the authenticated MAIN region.
export async function mountWorkspace(main) {
  if (!main) throw new Error("The MAIN workspace element was not found.");

  const editorUrl = new URL("./editor.html?v=20261205-2", import.meta.url);
  const previewUrl = new URL("../Preview/preview.html?v=20261205-1", import.meta.url);
  const [editorResponse, previewResponse] = await Promise.all([
    fetch(editorUrl),
    fetch(previewUrl)
  ]);

  if (!editorResponse.ok) throw new Error("Could not load the editor workspace markup.");
  if (!previewResponse.ok) throw new Error("Could not load the preview markup.");

  const [editorMarkup, previewMarkup] = await Promise.all([
    editorResponse.text(),
    previewResponse.text()
  ]);

  const editorTemplate = document.createElement("template");
  editorTemplate.innerHTML = editorMarkup.trim();
  const editorRoot = editorTemplate.content.querySelector(".editor-workspace");
  const previewMount = editorRoot?.querySelector("[data-preview-mount]");

  const previewTemplate = document.createElement("template");
  previewTemplate.innerHTML = previewMarkup.trim();
  const previewRoot = previewTemplate.content.querySelector(".preview-panel");

  if (!editorRoot || editorTemplate.content.children.length !== 1 ||
      !previewMount || !previewRoot || previewTemplate.content.children.length !== 1) {
    throw new Error("The editor or preview markup is invalid.");
  }

  previewMount.replaceWith(previewRoot);
  main.replaceChildren(editorRoot);
}

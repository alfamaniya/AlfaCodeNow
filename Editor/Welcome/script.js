async function loadWelcome() {
  const target = document.getElementById("welcome-content");
  if (!target) return;

  try {
    const response = await fetch(new URL("./index.html", import.meta.url));
    if (!response.ok) throw new Error("HTTP " + response.status);

    target.innerHTML = await response.text();
  } catch (error) {
    console.error("AlfaCodeNow welcome content could not be loaded:", error);
    target.textContent = "The welcome page could not be loaded. Please reload the page.";
  }
}

await loadWelcome();

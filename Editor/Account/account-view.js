// Open the Account view inside MAIN while preserving the current workspace nodes.
const main = document.getElementById("app-main");
const accountMarkupUrl = new URL("./account-view.html?v=20261205-1", import.meta.url);

let accountMarkupPromise = null;
let previousMainContent = null;

async function loadAccountMarkup() {
  if (!accountMarkupPromise) {
    accountMarkupPromise = fetch(accountMarkupUrl).then(async response => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.text();
    }).catch(error => {
      accountMarkupPromise = null;
      throw error;
    });
  }
  return accountMarkupPromise;
}

async function openAccount() {
  if (!main || previousMainContent) return;

  try {
    const markup = await loadAccountMarkup();
    const template = document.createElement("template");
    template.innerHTML = markup.trim();
    const accountView = template.content.querySelector(".account-view");

    if (!accountView || template.content.children.length !== 1) {
      throw new Error("The Account view markup is invalid.");
    }

    previousMainContent = Array.from(main.childNodes);
    main.replaceChildren(accountView);
    main.focus({ preventScroll: true });
    accountView.querySelector("[data-account-action='close']")?.focus();
  } catch (error) {
    console.error("AlfaCodeNow Account view could not be opened:", error);
    const message = document.createElement("p");
    message.className = "account-view-load-error";
    message.textContent = "The Account section could not be loaded. Please try again.";
    main?.replaceChildren(message);
  }
}

function closeAccount() {
  if (!main || !previousMainContent) return;
  main.replaceChildren(...previousMainContent);
  previousMainContent = null;
  main.focus({ preventScroll: true });
}

document.addEventListener("alfa:open-account", openAccount);

main?.addEventListener("click", event => {
  if (event.target.closest("[data-account-action='close']")) closeAccount();
});

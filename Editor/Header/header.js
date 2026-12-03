import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../Login/supabase-config.js?v=20261202-2";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const header = document.createElement("header");
header.className = "app-header";
header.innerHTML = `
  <strong class="header-brand">AlfaCodeNow</strong>
  <nav class="header-actions" aria-label="Workspace actions">
    <button class="header-button button-import" type="button">Import</button>
    <button class="header-button button-export" type="button">Export</button>
    <button class="header-button button-clear" type="button">Clear All Tabs</button>
    <button class="header-button button-reset" type="button">Factory Reset</button>\n    <button class="header-button button-settings" id="open-settings-button" type="button" aria-haspopup="dialog" aria-controls="settings-overlay">Settings</button>
    <a class="header-button button-home" href="./Welcome/index.html">Back to Welcome</a>
    <button class="header-button button-logout" type="button">Log out</button>
  </nav>
`;

document.body.insertBefore(header, document.body.firstChild);

const logoutButton = header.querySelector(".button-logout");

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  logoutButton.textContent = "Logging out...";

  const { error } = await supabase.auth.signOut();

  if (error) {
    logoutButton.disabled = false;
    logoutButton.textContent = "Log out";
    console.error("AlfaCodeNow sign-out failed:", error);
    window.alert("Could not log out. Please try again.");
    return;
  }

  window.location.replace("./Login/index.html");
});

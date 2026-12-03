import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../../Login/supabase-config.js?v=20261202-2";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const logoutButton = document.querySelector(".app-header .button-logout");

if (logoutButton) {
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

    window.location.replace(new URL("../../../index.html", import.meta.url).href);
  });
}
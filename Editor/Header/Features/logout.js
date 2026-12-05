import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../../Login/supabase-config.js?v=20261202-2";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const logoutButtons = document.querySelectorAll(".app-header .button-logout");

logoutButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    // Keep both responsive header variants in sync while sign-out is in progress.
    logoutButtons.forEach((item) => {
      item.disabled = true;
      item.textContent = "Logging out...";
    });

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      window.location.replace(new URL("../../../index.html", import.meta.url).href);
    } catch (error) {
      logoutButtons.forEach((item) => {
        item.disabled = false;
        item.textContent = "Log out";
      });
      console.error("AlfaCodeNow sign-out failed:", error);
      window.alert("Could not log out. Please try again.");
    }
  });
});

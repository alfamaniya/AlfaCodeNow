import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../Login/supabase-config.js?v=20261202-1";

let cleanup = null;

const formatDate = value => {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleString();
};

function setField(root, name, value) {
  const field = root.querySelector(`[data-account-field="${name}"]`);
  if (field) field.textContent = value || "Not available";
}

export async function init({ main }) {
  const view = main.querySelector(".account-view");
  if (!view) return;

  const status = view.querySelector("[data-account-status]");
  const backButton = view.querySelector("[data-account-view-back]");
  const onBack = () => window.history.back();
  backButton?.addEventListener("click", onBack);

  cleanup = () => backButton?.removeEventListener("click", onBack);

  const configured = SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("YOUR_") && Boolean(SUPABASE_ANON_KEY) &&
    !SUPABASE_ANON_KEY.includes("YOUR_");

  if (!configured) {
    status.textContent = "Authentication is not configured. Please contact the site administrator.";
    return;
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) {
      window.location.replace("./Login/index.html");
      return;
    }

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) {
      if (userError.status === 401 || userError.status === 403) {
        window.location.replace("./Login/index.html");
        return;
      }
      throw userError;
    }

    const user = userData.user;
    if (!user || user.id !== sessionData.session.user.id) {
      window.location.replace("./Login/index.html");
      return;
    }

    const metadata = user.user_metadata || {};
    setField(view, "name", metadata.full_name || metadata.name || metadata.display_name || "Not set");
    setField(view, "email", user.email);
    setField(view, "id", user.id);
    setField(view, "created", formatDate(user.created_at));
    setField(view, "verification", user.email_confirmed_at ? "Verified" : "Not verified");
    setField(view, "last-signin", formatDate(user.last_sign_in_at));
    const providers = user.app_metadata?.providers || (user.app_metadata?.provider ? [user.app_metadata.provider] : []);
    setField(view, "provider", providers.length ? providers.join(", ") : "Email");

    let palette = "Default";
    let sidebar = "Expanded";
    try {
      const savedPalette = localStorage.getItem("alfacodenow.interfacePalette");
      if (savedPalette) palette = savedPalette.replace(/\b\w/g, char => char.toUpperCase());
      sidebar = localStorage.getItem("app:sidebar-collapsed") === "true" ? "Compact" : "Expanded";
    } catch (error) {
      console.warn("Account preferences could not be read:", error);
    }
    setField(view, "palette", palette);
    setField(view, "sidebar", sidebar);
    status.textContent = "Your account information and browser preferences are up to date.";
  } catch (error) {
    console.error("AlfaCodeNow Account could not load user information:", error);
    status.textContent = "Unable to load account information. Check your connection and reload the page.";
  }
}

export function destroy() {
  if (cleanup) { cleanup(); cleanup = null; }
}

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../Login/supabase-config.js?v=20261202-1";

const body = document.body;
const status = document.getElementById("account-status");
const configured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

function showMessage(message) {
  body.hidden = false;
  status.textContent = message;
}

function redirectToLogin() {
  body.hidden = true;
  window.location.replace("../Login/index.html");
}

async function validateSession(client) {
  const { data: sessionData, error: sessionError } =
    await client.auth.getSession();

  if (sessionError) return null;
  const session = sessionData.session;
  if (!session) return false;

  const { data: userData, error: userError } =
    await client.auth.getUser();

  if (userError) {
    if (userError.status === 401 || userError.status === 403) return false;
    return null;
  }

  return Boolean(userData.user && userData.user.id === session.user.id);
}

function highlightRequestedSection() {
  const sectionName = new URLSearchParams(window.location.search).get("section");
  if (!sectionName) return;

  const allowedSections = ["profile", "security", "preferences"];
  if (!allowedSections.includes(sectionName)) return;

  const section = document.getElementById(sectionName);
  if (!section) return;

  section.scrollIntoView({ behavior: "smooth", block: "center" });
  section.classList.remove("is-highlighted");
  void section.offsetWidth;
  section.classList.add("is-highlighted");

  section.addEventListener("animationend", () => {
    section.classList.remove("is-highlighted");
  }, { once: true });
}

if (!configured) {
  showMessage("Authentication is not configured. Please contact the site administrator.");
} else {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  let redirecting = false;

  const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
    if ((event === "SIGNED_OUT" || event === "USER_DELETED") && !redirecting) {
      redirecting = true;
      window.location.replace("../../index.html");
    }
  });

  const access = await validateSession(supabase);

  if (access === false) {
    redirecting = true;
    redirectToLogin();
  } else if (access === null) {
    showMessage("Unable to verify your sign-in. Check your internet connection and reload the page.");
  } else {
    body.hidden = false;
    highlightRequestedSection();

    const recheckAccess = async () => {
      if (redirecting) return;
      const valid = await validateSession(supabase);
      if (valid === false) {
        redirecting = true;
        redirectToLogin();
      } else if (valid === null) {
        status.textContent = "Unable to refresh your sign-in status. Please reload the page.";
      }
    };

    window.addEventListener("focus", recheckAccess);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") recheckAccess();
    });
    window.addEventListener("pageshow", recheckAccess);
  }
}

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../Login/supabase-config.js?v=20261202-1";

const configured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

const body = document.body;
let redirecting = false;
let editorStarted = false;
let validationInProgress = null;
let supabase = null;

function showBlockedMessage(message) {
  const target = document.getElementById("editor") || document.getElementById("app-main");
  if (target) target.textContent = message;
  body.hidden = false;
}

function redirectToLogin() {
  if (redirecting) return;
  redirecting = true;
  body.hidden = true;
  window.location.replace("./Login/index.html");
}

async function validateSession() {
  if (!configured) return null;

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) return null;
  const session = sessionData.session;
  if (!session) return false;

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) {
    if (userError.status === 401 || userError.status === 403) return false;
    return null;
  }

  if (!userData.user || userData.user.id !== session.user.id) return false;
  return true;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load " + src));
    document.head.appendChild(script);
  });
}

async function startEditor() {
  if (editorStarted || redirecting) return;
  const main = document.getElementById("app-main");
  if (!main) {
    showBlockedMessage("The workspace could not be found. Please reload the page.");
    return;
  }
  editorStarted = true;

  try {
    await loadScript("../Engine/dist/codemirror.js?v=20261203-2");
    if (redirecting) return;

    await loadScript("./Demo/demo-content.js?v=20261202-1");
    if (redirecting) return;

    await loadScript("./Editor/document-manager.js?v=20261202-1");
    if (redirecting) return;

    const { mountWorkspace } = await import("../Editor/workspace.js?v=20261205-1");
    await mountWorkspace(main);
    if (redirecting) return;

    await loadScript("./Editor/editor.js?v=20261205-1");
    if (redirecting) return;

    body.hidden = false;
  } catch (error) {
    editorStarted = false;
    showBlockedMessage("The editor could not be loaded. Check your connection and reload the page.");
    console.error("AlfaCodeNow editor startup failed:", error);
  }
}

async function checkAccess() {
  if (redirecting) return false;
  if (validationInProgress) return validationInProgress;

  validationInProgress = (async () => {
    const valid = await validateSession();

    if (valid === false) {
      redirectToLogin();
      return false;
    }

    return valid;
  })();

  try {
    return await validationInProgress;
  } finally {
    validationInProgress = null;
  }
}

if (!configured) {
  showBlockedMessage("Authentication is not configured. Please contact the site administrator.");
} else {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT" || event === "USER_DELETED") {
      if (redirecting) return;
      redirecting = true;
      body.hidden = true;
      window.location.replace("../index.html");
    }
  });

  const access = await checkAccess();

  if (access === true) {
    await startEditor();

    window.addEventListener("focus", async () => {
      if (await checkAccess() === false) return;
    });

    document.addEventListener("visibilitychange", async () => {
      if (document.visibilityState === "visible") await checkAccess();
    });

    window.addEventListener("pageshow", async () => {
      await checkAccess();
    });

    window.setInterval(async () => {
      await checkAccess();
    }, 5 * 60 * 1000);
  } else if (access === null && !redirecting) {
    showBlockedMessage("Unable to verify your sign-in. Check your internet connection and reload the page.");
  }
}
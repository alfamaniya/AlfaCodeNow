import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js?v=20261202-1";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes("YOUR_");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const form = document.getElementById("authForm");
const signInTab = document.getElementById("signInTab");
const signUpTab = document.getElementById("signUpTab");
const title = document.getElementById("authTitle");
const subtitle = document.getElementById("authSubtitle");
const submitButton = document.getElementById("submitButton");
const password = document.getElementById("password");
const message = document.getElementById("authMessage");
const forgotPassword = document.getElementById("forgotPassword");
let mode = "signin";

function showMessage(text, type = "info") { message.textContent = text; message.className = "message show " + type; }
function ensureConfigured() {
  if (supabase) return true;
  showMessage("Supabase is not configured. Add your project URL and publishable/anon key in supabase-config.js. Never use a service_role key here.", "info");
  return false;
}
function setMode(next) {
  mode = next; const signup = mode === "signup";
  signInTab.classList.toggle("active", !signup); signUpTab.classList.toggle("active", signup);
  signInTab.setAttribute("aria-selected", String(!signup)); signUpTab.setAttribute("aria-selected", String(signup));
  title.innerHTML = signup ? "Create your account<span>.</span>" : "Welcome back<span>.</span>";
  subtitle.textContent = signup ? "A few details and your workspace is ready." : "Sign in to continue to your workspace.";
  submitButton.innerHTML = signup ? 'Create account <span>→</span>' : 'Sign in <span>→</span>';
  password.autocomplete = signup ? "new-password" : "current-password"; forgotPassword.hidden = signup;
  message.className = "message";
}
signInTab.addEventListener("click", () => setMode("signin"));
signUpTab.addEventListener("click", () => setMode("signup"));
if (window.location.hash === "#signup") setMode("signup");
document.getElementById("togglePassword").addEventListener("click", event => {
  const visible = password.type === "text"; password.type = visible ? "password" : "text";
  event.currentTarget.textContent = visible ? "Show" : "Hide";
});
form.addEventListener("submit", async event => {
  event.preventDefault(); if (!ensureConfigured()) return;
  const email = document.getElementById("email").value.trim(); const value = password.value;
  if (!email || value.length < 6) { showMessage("Enter a valid email address and a password with at least 6 characters.", "error"); return; }
  submitButton.disabled = true;
  try {
    if (mode === "signup") {
      const {data,error} = await supabase.auth.signUp({email,password:value,options:{emailRedirectTo:window.location.origin + window.location.pathname}});
      if (error) throw error;
      showMessage(data.session ? "Account created and signed in." : "Account created. Check your email to confirm your address.", "success");
    } else {
      const {data,error} = await supabase.auth.signInWithPassword({email,password:value});
      if (error) throw error;
      if (!data.session) throw new Error("Sign-in completed, but no active session was created. Please try again.");
      showMessage("Signed in successfully. Redirecting to your workspace...", "success");
      window.location.replace(new URL("../index.html", window.location.href).href);
    }
  } catch (error) { showMessage(error.message || "Authentication failed. Please try again.", "error"); }
  finally { submitButton.disabled = false; }
});
forgotPassword.addEventListener("click", async () => {
  if (!ensureConfigured()) return;
  const email = document.getElementById("email").value.trim();
  if (!email) { showMessage("Enter your email address first.", "error"); return; }
  try {
    const {error} = await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin + window.location.pathname});
    if (error) throw error; showMessage("If an account exists for this address, a password reset email will be sent.", "success");
  } catch (error) { showMessage(error.message || "Could not request a password reset.", "error"); }
});
document.getElementById("googleButton").addEventListener("click", async () => {
  if (!ensureConfigured()) return;
  try {
    const {error} = await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin + window.location.pathname}});
    if (error) throw error;
  } catch (error) { showMessage(error.message || "Google sign-in could not be started.", "error"); }
});
if (!configured) showMessage("Supabase setup required: add your project URL and public anon/publishable key to supabase-config.js. Do not expose a service_role key.", "info");
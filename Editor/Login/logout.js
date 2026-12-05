import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../Login/supabase-config.js?v=20261202-2";

export async function signOut() {
  const configured = SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("YOUR_") && Boolean(SUPABASE_ANON_KEY) &&
    !SUPABASE_ANON_KEY.includes("YOUR_");
  if (!configured) throw new Error("Authentication is not configured.");

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const { error } = await supabase.auth.signOut();
  if (error) throw error;

  window.location.replace(new URL("../../index.html", import.meta.url).href);
}

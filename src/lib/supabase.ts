import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

/**
 * Browser-safe Supabase client.
 *
 * Only the publishable key belongs in this client. Never place a service-role
 * or secret key in Vite environment variables or browser code.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  : null;

/**
 * Return the current authenticated user's access token for same-origin API calls.
 * The server must validate this token with Supabase before authorizing any action.
 */
export async function getSupabaseAccessToken(): Promise<string | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error("Unable to read the Supabase session:", error.message);
      return null;
    }
    return data.session?.access_token ?? null;
  } catch (error) {
    console.error("Unable to read the Supabase session:", error);
    return null;
  }
}

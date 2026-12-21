import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export type SasProfileRole = "user" | "admin" | "owner";

type AuthResult = {
  error: string | null;
};

type SignUpResult = AuthResult & {
  needsEmailConfirmation: boolean;
};

function normalizeRole(value: unknown): SasProfileRole {
  return value === "owner" || value === "admin" ? value : "user";
}

export function useSasAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<SasProfileRole>("user");
  const [loading, setLoading] = useState(true);
  const authEpoch = useRef(0);

  const fetchProfileRole = useCallback(async (userId: string): Promise<SasProfileRole> => {
    if (!supabase) return "user";

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("Unable to load SAS profile role:", error.message);
        return "user";
      }

      return normalizeRole(data?.role);
    } catch (error) {
      console.error("Unable to load SAS profile role:", error);
      return "user";
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const requestEpoch = ++authEpoch.current;
    if (!supabase) {
      setUser(null);
      setRole("user");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.getUser();

      if (requestEpoch !== authEpoch.current) return;

      if (error || !data.user) {
        setUser(null);
        setRole("user");
        setLoading(false);
        return;
      }

      setUser(data.user);
      const nextRole = await fetchProfileRole(data.user.id);
      if (requestEpoch !== authEpoch.current) return;

      setRole(nextRole);
      setLoading(false);
    } catch (error) {
      if (requestEpoch !== authEpoch.current) return;
      console.error("Unable to refresh SAS authentication:", error);
      setUser(null);
      setRole("user");
      setLoading(false);
    }
  }, [fetchProfileRole]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const requestEpoch = ++authEpoch.current;
      const nextUser = session?.user ?? null;
      setUser(nextUser);

      if (!nextUser) {
        setRole("user");
        setLoading(false);
        return;
      }

      setLoading(true);
      // Query the profile after the auth callback has returned.
      window.setTimeout(() => {
        if (!active || requestEpoch !== authEpoch.current) return;
        void fetchProfileRole(nextUser.id).then((nextRole) => {
          if (!active || requestEpoch !== authEpoch.current) return;
          setRole(nextRole);
          setLoading(false);
        });
      }, 0);
    });

    void refreshUser();

    return () => {
      active = false;
      authEpoch.current += 1;
      data.subscription.unsubscribe();
    };
  }, [fetchProfileRole, refreshUser]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: "Supabase is not configured." };

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      return { error: error?.message ?? null };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Unable to sign in." };
    }
  }, []);

  const signUp = useCallback(async (
    email: string,
    password: string,
    preferredLanguage: "en" | "ku" | "ar" | "tr" = "ku",
  ): Promise<SignUpResult> => {
    if (!supabase) {
      return { error: "Supabase is not configured.", needsEmailConfirmation: false };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { preferred_language: preferredLanguage },
        },
      });

      return {
        error: error?.message ?? null,
        needsEmailConfirmation: !error && !data.session,
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : "Unable to create the account.",
        needsEmailConfirmation: false,
      };
    }
  }, []);

  const signOut = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) return { error: "Supabase is not configured." };

    try {
      const { error } = await supabase.auth.signOut();
      return { error: error?.message ?? null };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Unable to sign out." };
    }
  }, []);

  return {
    configured: isSupabaseConfigured,
    loading,
    user,
    role,
    isOwner: role === "owner",
    isAdmin: role === "admin" || role === "owner",
    signIn,
    signUp,
    signOut,
    refreshUser,
  };
}

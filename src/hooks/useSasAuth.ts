import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export type SasProfileRole = "user" | "admin" | "owner";

type AuthResult = {
  error: string | null;
};

type SignUpResult = AuthResult & {
  needsEmailConfirmation: boolean;
};

export function useSasAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<SasProfileRole>("user");
  const [loading, setLoading] = useState(true);
  const [configured] = useState(isSupabaseConfigured);

  const loadProfileRole = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Unable to load SAS profile role:", error.message);
      setRole("user");
      return;
    }

    const nextRole = data?.role;
    setRole(nextRole === "owner" || nextRole === "admin" ? nextRole : "user");
  }, []);

  const refreshUser = useCallback(async () => {
    if (!supabase) {
      setUser(null);
      setRole("user");
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      setUser(null);
      setRole("user");
      setLoading(false);
      return;
    }

    setUser(data.user);
    await loadProfileRole(data.user.id);
    setLoading(false);
  }, [loadProfileRole]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;
    void refreshUser();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (!nextUser) {
        setRole("user");
        setLoading(false);
        return;
      }

      setLoading(true);
      // Defer the profile query until after the auth callback returns.
      window.setTimeout(() => {
        if (!active) return;
        void loadProfileRole(nextUser.id).finally(() => {
          if (active) setLoading(false);
        });
      }, 0);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [loadProfileRole, refreshUser]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: "Supabase is not configured." };
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    return { error: error?.message ?? null };
  }, []);

  const signUp = useCallback(async (
    email: string,
    password: string,
    preferredLanguage: "en" | "ku" | "ar" | "tr" = "ku",
  ): Promise<SignUpResult> => {
    if (!supabase) {
      return { error: "Supabase is not configured.", needsEmailConfirmation: false };
    }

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
  }, []);

  const signOut = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) return { error: "Supabase is not configured." };
    const { error } = await supabase.auth.signOut();
    return { error: error?.message ?? null };
  }, []);

  return {
    configured,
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

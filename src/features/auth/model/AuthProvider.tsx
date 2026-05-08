import type { ReactNode } from "react";
import { createContext, useContext, useEffect } from "react";

import type { Session, User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  supabase,
  supabaseConfigurationError,
  supabaseConfigured,
} from "@shared/api/supabase";

// ─── Tipos ────────────────────────────────────────────────────────────────────

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  error: Error | null;
  refreshSession: () => Promise<Session | null>;
  signOut: () => Promise<void>;
};

// ─── Constantes ───────────────────────────────────────────────────────────────

const AUTH_SESSION_KEY = ["auth", "session"];

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ─── Función de obtención de sesión ───────────────────────────────────────────

async function getSession(): Promise<Session | null> {
  if (!supabase) throw new Error(supabaseConfigurationError);
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: AUTH_SESSION_KEY,
    queryFn: getSession,
    enabled: supabaseConfigured,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });

  // Listener en tiempo real de cambios de sesión
  useEffect(() => {
    if (!supabase) return undefined;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      queryClient.setQueryData(AUTH_SESSION_KEY, session ?? null);
    });

    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const signOut = async () => {
    if (!supabase) throw new Error(supabaseConfigurationError);
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    queryClient.setQueryData(AUTH_SESSION_KEY, null);
  };

  const value: AuthContextValue = {
    session: sessionQuery.data ?? null,
    user: sessionQuery.data?.user ?? null,
    loading: supabaseConfigured ? sessionQuery.isLoading : false,
    error:
      sessionQuery.error instanceof Error
        ? sessionQuery.error
        : !supabaseConfigured
          ? new Error(supabaseConfigurationError)
          : null,
    refreshSession: async () => {
      if (!supabaseConfigured) return null;
      const result = await sessionQuery.refetch();
      return result.data ?? null;
    },
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}

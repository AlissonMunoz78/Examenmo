import { supabase, supabaseConfigurationError } from "@shared/api/supabase";

export const authApi = {
  async signIn(email: string, password: string) {
    if (!supabase) throw new Error(supabaseConfigurationError);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async signUp(email: string, password: string) {
    if (!supabase) throw new Error(supabaseConfigurationError);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    return data;
  },

  async signOut() {
    if (!supabase) throw new Error(supabaseConfigurationError);
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },

  async getSession() {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  },
};

import { supabase } from "@/lib/supabase";
import { UserRole } from "@/types";

export const authService = {
  async signUp(email: string, password: string, nombre: string, apellido: string, rol: UserRole) {
    const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
    if (authError) throw authError;
    if (!authData.user) throw new Error('No se pudo crear el usuario');

    const { error: userError } = await supabase.from('usuarios').insert({
      id: authData.user.id,
      email,
      nombre,
      apellido,
      rol,
      activo: true,
    } as any);
    if (userError) throw userError;

    return authData;
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase.from('usuarios').select('*').eq('id', user.id).single();
    return data;
  },
};
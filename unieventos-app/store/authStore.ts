import { create } from 'zustand';
import { Usuario, Alumno } from '@/types';
import { authService } from '@/services/authService';
import { supabase } from '@/lib/supabase';

interface AuthState {
  user: Usuario | null;
  alumno: Alumno | null;
  session: any | null;
  loading: boolean;
  initialized: boolean;
  setSession: (session: any) => void;
  loadUser: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, nombre: string, apellido: string, rol: any) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  alumno: null,
  session: null,
  loading: false,
  initialized: false,

  setSession: (session) => set({ session }),

  loadUser: async () => {
    try {
      const session = await authService.getSession();
      if (!session) { set({ initialized: true }); return; }
      const user = await authService.getCurrentUser();
      set({ session, user, initialized: true });

      if (user?.rol === 'alumno') {
        const { data: alumno } = await supabase
          .from('alumnos')
          .select('*, universidad:universidades(*)')
          .eq('usuario_id', user.id)
          .single();
        set({ alumno });
      }
    } catch {
      set({ initialized: true });
    }
  },

  signIn: async (email, password) => {
    set({ loading: true });
    try {
      const { session } = await authService.signIn(email, password);
      const user = await authService.getCurrentUser();
      set({ session, user });
      if (user?.rol === 'alumno') {
        const { data: alumno } = await supabase
          .from('alumnos')
          .select('*, universidad:universidades(*)')
          .eq('usuario_id', user.id)
          .single();
        set({ alumno });
      }
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (email, password, nombre, apellido, rol) => {
    set({ loading: true });
    try {
      await authService.signUp(email, password, nombre, apellido, rol);
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    await authService.signOut();
    set({ user: null, alumno: null, session: null });
  },
}));
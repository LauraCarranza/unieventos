import { create } from 'zustand';
import { Evento, CategoriaEvento } from '@/types';
import { eventosService } from '@/services/eventosService';

interface EventosState {
  eventos: Evento[];
  destacados: Evento[];
  categorias: CategoriaEvento[];
  selectedEvento: Evento | null;
  loading: boolean;
  filters: { modalidad?: string; categoria_id?: string; es_gratuito?: boolean; search?: string };
  fetchEventos: () => Promise<void>;
  fetchDestacados: () => Promise<void>;
  fetchCategorias: () => Promise<void>;
  fetchEvento: (id: string) => Promise<void>;
  setFilter: (filters: EventosState['filters']) => void;
  clearFilters: () => void;
}

export const useEventosStore = create<EventosState>((set, get) => ({
  eventos: [],
  destacados: [],
  categorias: [],
  selectedEvento: null,
  loading: false,
  filters: {},

  fetchEventos: async () => {
    set({ loading: true });
    try {
      const data = await eventosService.getEventos(get().filters);
      set({ eventos: data || [] });
    } finally {
      set({ loading: false });
    }
  },

  fetchDestacados: async () => {
    const data = await eventosService.getEventoDestacados();
    set({ destacados: data || [] });
  },

  fetchCategorias: async () => {
    const data = await eventosService.getCategorias();
    set({ categorias: data || [] });
  },

  fetchEvento: async (id) => {
    set({ loading: true });
    try {
      const data = await eventosService.getEventoById(id);
      set({ selectedEvento: data });
    } finally {
      set({ loading: false });
    }
  },

  setFilter: (filters) => {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchEventos();
  },

  clearFilters: () => {
    set({ filters: {} });
    get().fetchEventos();
  },
}));
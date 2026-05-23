import { supabase } from "@/lib/supabase";

const EVENTO_SELECT = `
  *,
  categoria:categoria_eventos(*),
  empresa:empresas(razon_social, logo_url, verificada),
  universidad:universidades(nombre_institucion, siglas, logo_url, verificada)
`;

export const eventosService = {
  async getEventos(filters?: { modalidad?: string; categoria_id?: string; es_gratuito?: boolean; search?: string }) {
    let query = supabase
      .from('eventos')
      .select(EVENTO_SELECT)
      .eq('publicado', true)
      .order('fecha_inicio', { ascending: true });

    if (filters?.modalidad) query = query.eq('modalidad', filters.modalidad);
    if (filters?.categoria_id) query = query.eq('categoria_evento_id', filters.categoria_id);
    if (filters?.es_gratuito !== undefined) query = query.eq('es_gratuito', filters.es_gratuito);
    if (filters?.search) query = query.ilike('titulo', `%${filters.search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getEventoDestacados() {
    const { data, error } = await supabase
      .from('eventos')
      .select(EVENTO_SELECT)
      .eq('publicado', true)
      .eq('destacado', true)
      .order('fecha_inicio', { ascending: true })
      .limit(5);
    if (error) throw error;
    return data;
  },

  async getEventoById(id: string) {
    const { data, error } = await supabase
      .from('eventos')
      .select(EVENTO_SELECT)
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async getEventosByOrganizador(empresaId?: string, universidadId?: string) {
    let query = supabase.from('eventos').select(EVENTO_SELECT);
    if (empresaId) query = query.eq('empresa_id', empresaId);
    if (universidadId) query = query.eq('universidad_id', universidadId);
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createEvento(evento: any) {
    const { data, error } = await supabase.from('eventos').insert(evento).select().single();
    if (error) throw error;
    return data;
  },

  async updateEvento(id: string, eventoUD: string) {
    const { data, error } = await supabase.from('eventos').update(eventoUD).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  async getCategorias() {
    const { data, error } = await supabase.from('categoria_eventos').select('*').order('nombre');
    if (error) throw error;
    return data;
  },
};
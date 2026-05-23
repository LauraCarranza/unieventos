import { supabase } from "@/lib/supabase";

export const asistenciaService = {
  async inscribirse(alumno_id: string, evento_id: string) {
    const { data, error } = await supabase
      .from('asistencia')
      .insert({ alumno_id, evento_id, estado: 'inscrito' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async cancelarInscripcion(alumno_id: string, evento_id: string) {
    const { error } = await supabase
      .from('asistencia')
      .update({ estado: 'cancelado' })
      .eq('alumno_id', alumno_id)
      .eq('evento_id', evento_id);
    if (error) throw error;
  },

  async getInscripcionesAlumno(alumno_id: string) {
    const { data, error } = await supabase
      .from('asistencia')
      .select(`*, evento:eventos(*, categoria:categoria_eventos(*))`)
      .eq('alumno_id', alumno_id)
      .neq('estado', 'cancelado')
      .order('fecha_inscripcion', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getCertificadosAlumno(alumno_id: string) {
    const { data, error } = await supabase
      .from('asistencia')
      .select(`*, evento:eventos(titulo, fecha_inicio, imagen_url, categoria:categoria_eventos(*))`)
      .eq('alumno_id', alumno_id)
      .eq('estado', 'asistió')
      .not('certificado_url', 'is', null)
      .order('fecha_asistencia', { ascending: false });
    if (error) throw error;
    return data;
  },

  async isInscrito(alumno_id: string, evento_id: string) {
    const { data } = await supabase
      .from('asistencia')
      .select('id, estado')
      .eq('alumno_id', alumno_id)
      .eq('evento_id', evento_id)
      .neq('estado', 'cancelado')
      .single();
    return !!data;
  },

  async getAsistenciasByEvento(evento_id: string) {
    const { data, error } = await supabase
      .from('asistencia')
      .select(`*, alumno:alumnos(*, usuario:usuarios(nombre, apellido, email, avatar_url))`)
      .eq('evento_id', evento_id)
      .order('fecha_inscripcion', { ascending: false });
    if (error) throw error;
    return data;
  },
};
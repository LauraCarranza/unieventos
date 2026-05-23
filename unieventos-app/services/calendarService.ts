import { supabase } from '@/lib/supabase';

// ─── Types alineados al schema ────────────────────────────────────────────────

export type CalendarEvento = {
  id: string;
  titulo: string;
  descripcion: string | null;
  categoria: string;
  color_hex: string;
  modalidad: 'presencial' | 'virtual' | 'híbrido';
  fecha_inicio: string;
  fecha_fin: string | null;
  fecha_limite_inscripcion: string | null;
  cupo_maximo: number | null;
  inscritos_count: number;
  es_gratuito: boolean;
  precio: number;
  publicado: boolean;
  destacado: boolean;
  imagen_url: string | null;
  ubicacion: string | null;
  url_evento: string | null;
  tipo_organizador: 'empresa' | 'universidad';
  organizador_nombre: string;
  organizador_logo: string | null;
};

export type DiaConEventos = {
  fecha: string; // 'YYYY-MM-DD'
  color: string; // color_hex del primer evento del día
};

export type Reminder = {
  id: string;
  titulo: string;
  evento_id: string;
  fecha_limite_inscripcion: string;
  minutos_restantes: number;
};

// ─── Obtener eventos del mes para el alumno autenticado ───────────────────────
// Retorna todos los eventos publicados en el mes indicado,
// más info de si el alumno ya está inscrito.

export async function getEventosMes(
  year: number,
  month: number // 1-based
): Promise<{ eventos: CalendarEvento[]; error: string | null }> {
  const inicio = new Date(year, month - 1, 1).toISOString();
  const fin = new Date(year, month, 0, 23, 59, 59).toISOString();

  const { data, error } = await supabase
    .from('v_eventos_completos')
    .select('*')
    .eq('publicado', true)
    .gte('fecha_inicio', inicio)
    .lte('fecha_inicio', fin)
    .order('fecha_inicio', { ascending: true });

  if (error) return { eventos: [], error: error.message };
  return { eventos: (data as CalendarEvento[]) ?? [], error: null };
}

// ─── Agrupar eventos por día (para los dots del calendario) ──────────────────

export function agruparEventosPorDia(eventos: CalendarEvento[]): Record<number, string> {
  const mapa: Record<number, string> = {};
  for (const ev of eventos) {
    const dia = new Date(ev.fecha_inicio).getDate();
    if (!mapa[dia]) mapa[dia] = ev.color_hex; // primer color del día
  }
  return mapa;
}

// ─── Eventos de un día específico ────────────────────────────────────────────

export function getEventosDia(
  eventos: CalendarEvento[],
  dia: number,
  year: number,
  month: number
): CalendarEvento[] {
  return eventos.filter((ev) => {
    const d = new Date(ev.fecha_inicio);
    return d.getDate() === dia && d.getMonth() === month - 1 && d.getFullYear() === year;
  });
}

// ─── Recordatorios: eventos con inscripción próxima a vencer ─────────────────
// Devuelve eventos donde fecha_limite_inscripcion está dentro de las próximas 2 horas

export async function getRecordatoriosPróximos(): Promise<{
  recordatorios: Reminder[];
  error: string | null;
}> {
  const ahora = new Date();
  const en2h = new Date(ahora.getTime() + 2 * 60 * 60 * 1000);

  const { data, error } = await supabase
    .from('eventos')
    .select(`
      id,
      titulo,
      fecha_limite_inscripcion
    `)
    .eq('publicado', true)
    .gte('fecha_limite_inscripcion', ahora.toISOString())
    .lte('fecha_limite_inscripcion', en2h.toISOString())
    .order('fecha_limite_inscripcion', { ascending: true });

  if (error) return { recordatorios: [], error: error.message };

  const recordatorios: Reminder[] = (data ?? []).map((ev: any) => {
    const limite = new Date(ev.fecha_limite_inscripcion);
    const minutos = Math.round((limite.getTime() - ahora.getTime()) / 60000);
    return {
      id: ev.id,
      titulo: ev.titulo,
      evento_id: ev.id,
      fecha_limite_inscripcion: ev.fecha_limite_inscripcion,
      minutos_restantes: minutos,
    };
  });

  return { recordatorios, error: null };
}

// ─── Inscribirse a un evento ─────────────────────────────────────────────────

export async function inscribirseEvento(
  alumnoId: string,
  eventoId: string
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabase.from('asistencia').insert({
    alumno_id: alumnoId,
    evento_id: eventoId,
    estado: 'inscrito',
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, error: null };
}

// ─── Cancelar inscripción ────────────────────────────────────────────────────

export async function cancelarInscripcion(
  alumnoId: string,
  eventoId: string
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabase
    .from('asistencia')
    .update({ estado: 'cancelado' })
    .eq('alumno_id', alumnoId)
    .eq('evento_id', eventoId);

  if (error) return { ok: false, error: error.message };
  return { ok: true, error: null };
}

// ─── Estado de inscripción del alumno en un evento ───────────────────────────

export async function getEstadoInscripcion(
  alumnoId: string,
  eventoId: string
): Promise<{ estado: string | null; error: string | null }> {
  const { data, error } = await supabase
    .from('asistencia')
    .select('estado')
    .eq('alumno_id', alumnoId)
    .eq('evento_id', eventoId)
    .maybeSingle();

  if (error) return { estado: null, error: error.message };
  return { estado: data?.estado ?? null, error: null };
}
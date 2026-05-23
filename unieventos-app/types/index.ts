export type UserRole = 'alumno' | 'empresa' | 'universidad';
export type EventModalidad = 'presencial' | 'virtual' | 'híbrido';
export type AsistenciaEstado = 'inscrito' | 'confirmado' | 'asistió' | 'no_asistió' | 'cancelado';

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  avatar_url?: string;
  rol: UserRole;
  activo: boolean;
  created_at: string;
}

export interface Alumno {
  id: string;
  usuario_id: string;
  codigo_estudiantil?: string;
  carrera?: string;
  ciclo?: number;
  universidad_id?: string;
  usuario?: Usuario;
  universidad?: Universidad;
}

export interface Universidad {
  id: string;
  usuario_id: string;
  nombre_institucion: string;
  siglas?: string;
  tipo?: 'pública' | 'privada';
  logo_url?: string;
  verificada: boolean;
}

export interface Empresa {
  id: string;
  usuario_id: string;
  razon_social: string;
  logo_url?: string;
  verificada: boolean;
}

export interface CategoriaEvento {
  id: string;
  nombre: string;
  icono?: string;
  color_hex: string;
}

export interface Evento {
  id: string;
  titulo: string;
  descripcion?: string;
  categoria_evento_id: string;
  empresa_id?: string;
  universidad_id?: string;
  modalidad: EventModalidad;
  ubicacion?: string;
  url_evento?: string;
  imagen_url?: string;
  fecha_inicio: string;
  fecha_fin?: string;
  cupo_maximo?: number;
  inscritos_count: number;
  es_gratuito: boolean;
  precio: number;
  publicado: boolean;
  destacado: boolean;
  created_at: string;
  categoria?: CategoriaEvento;
  empresa?: Empresa;
  universidad?: Universidad;
}

export interface Asistencia {
  id: string;
  alumno_id: string;
  evento_id: string;
  estado: AsistenciaEstado;
  fecha_inscripcion: string;
  fecha_asistencia?: string;
  certificado_url?: string;
  calificacion?: number;
  evento?: Evento;
}

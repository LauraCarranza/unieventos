import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, useColorScheme, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Ionicons } from '@expo/vector-icons';
import { useEventosStore } from '@/store/eventosStore';
import { useAuthStore } from '@/store/authStore';
import { asistenciaService } from '@/services/asistencia';
import { Button } from '@/components/button';
import { Colors, MODALIDAD_COLORS, MODALIDAD_LABELS } from '@/constants/Colors';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { selectedEvento, fetchEvento, loading } = useEventosStore();
  const { alumno, user } = useAuthStore();
  const [inscrito, setInscrito] = useState(false);
  const [inscribiendo, setInscribiendo] = useState(false);
  const isDark = useColorScheme() === 'dark';
  const s = isDark ? dark : light;

  useEffect(() => {
    if (id) fetchEvento(id);
  }, [id]);

  useEffect(() => {
    if (alumno && id) {
      asistenciaService.isInscrito(alumno.id, id).then(setInscrito);
    }
  }, [alumno, id]);

  const evento = selectedEvento;
  if (!evento) return null;

  const fecha = format(new Date(evento.fecha_inicio), "EEEE d 'de' MMMM, yyyy", { locale: es });
  const hora = format(new Date(evento.fecha_inicio), "HH:mm");
  const organizador = evento.empresa?.razon_social || evento.universidad?.nombre_institucion || 'Organizador';
  const modalidadColor = MODALIDAD_COLORS[evento.modalidad];
  const cuposDisponibles = evento.cupo_maximo ? evento.cupo_maximo - evento.inscritos_count : null;

  const handleInscripcion = async () => {
    if (!alumno) { router.push('/login' as any); return; }
    setInscribiendo(true);
    try {
      if (inscrito) {
        await asistenciaService.cancelarInscripcion(alumno.id, evento.id);
        setInscrito(false);
        Alert.alert('Inscripción cancelada', 'Tu inscripción ha sido cancelada.');
      } else {
        await asistenciaService.inscribirse(alumno.id, evento.id);
        setInscrito(true);
        Alert.alert('¡Inscrito!', 'Te has inscrito exitosamente. Recibirás un correo de confirmación.');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo procesar tu solicitud.');
    } finally {
      setInscribiendo(false);
    }
  };

  const handleShare = async () => {
    await Share.share({ message: `📢 ${evento.titulo}\n📅 ${fecha} · ${hora}\n\nVía UniEventos 🎓` });
  };

  return (
    <View style={[styles.container, s.bg]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View style={styles.bannerContainer}>
          <Image source={{ uri: evento.imagen_url || 'https://placehold.co/400x240/6C47FF/white?text=UniEventos' }}
            style={styles.banner} contentFit="cover" />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#111" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color="#111" />
          </TouchableOpacity>
          <View style={[styles.modalidadTag, { backgroundColor: modalidadColor }]}>
            <Text style={styles.modalidadTagText}>{MODALIDAD_LABELS[evento.modalidad]}</Text>
          </View>
        </View>

        <View style={[styles.content, s.surface]}>
          {/* Categoría y título */}
          <Text style={[styles.categoria, { color: Colors.primary }]}>{evento.categoria?.nombre?.toUpperCase()}</Text>
          <Text style={[styles.titulo, s.text]}>{evento.titulo}</Text>

          {/* Info rápida */}
          <View style={[styles.infoGrid, s.infoBg]}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
              <Text style={[styles.infoLabel, s.textSecondary]}>Fecha</Text>
              <Text style={[styles.infoValue, s.text]} numberOfLines={2}>{fecha}</Text>
            </View>
            <View style={[styles.infoDivider, s.divider]} />
            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={22} color={Colors.primary} />
              <Text style={[styles.infoLabel, s.textSecondary]}>Hora</Text>
              <Text style={[styles.infoValue, s.text]}>{hora}</Text>
            </View>
            <View style={[styles.infoDivider, s.divider]} />
            <View style={styles.infoItem}>
              <Ionicons name="people-outline" size={22} color={Colors.primary} />
              <Text style={[styles.infoLabel, s.textSecondary]}>Inscritos</Text>
              <Text style={[styles.infoValue, s.text]}>{evento.inscritos_count}{evento.cupo_maximo ? `/${evento.cupo_maximo}` : ''}</Text>
            </View>
          </View>

          {/* Ubicación */}
          {evento.ubicacion && (
            <View style={[styles.ubicacionBox, s.card]}>
              <Ionicons name="location-outline" size={22} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.ubicacionLabel, s.textSecondary]}>Ubicación</Text>
                <Text style={[styles.ubicacionValue, s.text]}>{evento.ubicacion}</Text>
              </View>
            </View>
          )}

          {/* Descripción */}
          <Text style={[styles.sectionTitle, s.text]}>Acerca del evento</Text>
          <Text style={[styles.descripcion, s.textSecondary]}>{evento.descripcion || 'Sin descripción disponible.'}</Text>

          {/* Organizador */}
          <Text style={[styles.sectionTitle, s.text]}>Organizado por</Text>
          <View style={[styles.orgBox, s.card]}>
            <Image
              source={{ uri: evento.empresa?.logo_url || evento.universidad?.logo_url || `https://ui-avatars.com/api/?name=${organizador}&background=6C47FF&color=fff` }}
              style={styles.orgLogo} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.orgNombre, s.text]}>{organizador}</Text>
              {(evento.empresa?.verificada || evento.universidad?.verificada) && (
                <View style={styles.verificadoRow}>
                  <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                  <Text style={[styles.verificado, { color: Colors.success }]}>  Organización verificada</Text>
                </View>
              )}
            </View>
          </View>

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, s.surface]}>
        <View>
          <Text style={[styles.precio, s.text]}>{evento.es_gratuito ? 'Gratis' : `S/ ${evento.precio}`}</Text>
          {cuposDisponibles !== null && (
            <View style={styles.cuposRow}>
              <Ionicons
                name={cuposDisponibles < 10 ? 'alert-circle-outline' : 'checkmark-circle-outline'}
                size={13}
                color={cuposDisponibles < 10 ? Colors.error : Colors.success}
              />
              <Text style={[styles.cupos, { color: cuposDisponibles < 10 ? Colors.error : Colors.success }]}>
                {' '}{cuposDisponibles} cupos disponibles
              </Text>
            </View>
          )}
        </View>
        <Button
          title={inscrito ? 'Cancelar inscripción' : 'Inscribirme ahora'}
          onPress={handleInscripcion}
          loading={inscribiendo}
          variant={inscrito ? 'outline' : 'primary'}
          fullWidth={false}
          style={{ paddingHorizontal: 24 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bannerContainer: { position: 'relative' },
  banner: { width: '100%', height: 260 },
  backBtn: { position: 'absolute', top: 50, left: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
  shareBtn: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
  modalidadTag: { position: 'absolute', bottom: 16, left: 16, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  modalidadTagText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  content: { borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, padding: 20 },
  categoria: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
  titulo: { fontSize: 22, fontWeight: '800', marginBottom: 20, lineHeight: 28 },
  infoGrid: { flexDirection: 'row', borderRadius: 14, padding: 16, marginBottom: 16, alignItems: 'center' },
  infoItem: { flex: 1, alignItems: 'center', gap: 4 },
  infoLabel: { fontSize: 11, fontWeight: '500' },
  infoValue: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  infoDivider: { width: 1, height: 40 },
  ubicacionBox: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, padding: 14, marginBottom: 20 },
  ubicacionLabel: { fontSize: 11 },
  ubicacionValue: { fontSize: 14, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginBottom: 10 },
  descripcion: { fontSize: 14, lineHeight: 22, marginBottom: 24 },
  orgBox: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, padding: 14, marginBottom: 20 },
  orgLogo: { width: 48, height: 48, borderRadius: 24 },
  orgNombre: { fontSize: 15, fontWeight: '700' },
  verificadoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  verificado: { fontSize: 12 },
  cuposRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  cupos: { fontSize: 12 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, paddingBottom: 34, borderTopWidth: 1, borderTopColor: Colors.border },
  precio: { fontSize: 20, fontWeight: '800' },
});

const light = StyleSheet.create({ bg: { backgroundColor: Colors.background }, surface: { backgroundColor: Colors.surface }, text: { color: Colors.text }, textSecondary: { color: Colors.textSecondary }, card: { backgroundColor: Colors.background }, infoBg: { backgroundColor: Colors.background }, divider: { backgroundColor: Colors.border } });
const dark = StyleSheet.create({ bg: { backgroundColor: Colors.backgroundDark }, surface: { backgroundColor: Colors.surfaceDark }, text: { color: '#F1F1F1' }, textSecondary: { color: '#9CA3AF' }, card: { backgroundColor: '#1E1E35' }, infoBg: { backgroundColor: '#1E1E35' }, divider: { backgroundColor: Colors.borderDark } });
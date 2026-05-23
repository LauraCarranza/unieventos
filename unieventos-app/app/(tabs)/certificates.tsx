import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  useColorScheme, Linking, useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { asistenciaService } from '@/services/asistencia';
import { Colors } from '@/constants/Colors';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const AÑOS = ['Todos', '2026', '2025', '2024', '2023'];
const TIPOS = ['Todos los Tipos', 'Seminarios', 'Talleres', 'Conferencias', 'Workshops'];

const MOCK_CERTS = [
  { id: '1', titulo: 'Desarrollo de Software Moderno', fecha: '15 Mar, 2024', tipo: 'Workshop', color: '#4f46e5', imagen: 'https://placehold.co/400x200/4f46e5/white?text=Workshop' },
  { id: '2', titulo: 'Liderazgo Estudiantil en la Era Digital', fecha: '28 Feb, 2024', tipo: 'Seminario', color: '#00687a', imagen: 'https://placehold.co/400x200/00687a/white?text=Seminario' },
  { id: '3', titulo: 'Fundamentos de Business Intelligence', fecha: '12 Dic, 2023', tipo: 'Taller', color: '#7e3000', imagen: 'https://placehold.co/400x200/7e3000/white?text=Taller' },
  { id: '4', titulo: 'Sustentabilidad Urbana en el Siglo XXI', fecha: '05 Oct, 2023', tipo: 'Conferencia', color: '#3525cd', imagen: 'https://placehold.co/400x200/3525cd/white?text=Conferencia' },
];

export default function CertificatesScreen() {
  const { alumno, user } = useAuthStore();
  const { width } = useWindowDimensions();
  const [certificados, setCertificados] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [añoFiltro, setAñoFiltro] = useState('Todos');
  const [tipoFiltro, setTipoFiltro] = useState('Todos los Tipos');
  const isDark = useColorScheme() === 'dark';

  const PADDING = 20;
  const GAP = 12;
  const cardWidth = (width - PADDING * 2 - GAP) / 2;

  useEffect(() => {
    if (alumno) {
      asistenciaService.getCertificadosAlumno(alumno.id)
        .then(data => setCertificados(data?.length ? data : MOCK_CERTS))
        .catch(() => setCertificados(MOCK_CERTS))
        .finally(() => setLoading(false));
    } else {
      setCertificados(MOCK_CERTS);
      setLoading(false);
    }
  }, [alumno]);

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0f0f1a' : '#f9f9ff' }]}>
      <LinearGradient
        colors={isDark ? ['#1a0050', '#0f0f1a', '#001a26'] : ['#e2dfff', '#f9f9ff', '#acedff']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Header — mismo patrón que CalendarScreen */}
      <View style={[
        styles.header,
        {
          backgroundColor: isDark ? Colors.surfaceDark : Colors.surface,
          borderBottomColor: isDark ? Colors.borderDark : Colors.border,
        },
      ]}>
        <Text style={[styles.brand, { color: Colors.primary }]}>UniEvents</Text>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: Colors.primaryLight }]}
          accessibilityLabel="Notificaciones"
        >
          <Ionicons name="notifications-outline" size={21} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Título */}
        <View style={styles.titleSection}>
          <Text style={[styles.pageTitle, { color: isDark ? '#f1f1f1' : '#111c2d' }]}>Mis Certificados</Text>
          <Text style={[styles.pageSub, { color: isDark ? '#9ca3af' : '#464555' }]}>
            Gestiona y descarga tus logros académicos obtenidos en eventos.
          </Text>
        </View>

        {/* Filtro año */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow} contentContainerStyle={styles.filtersContent}>
          {AÑOS.map(año => (
            <TouchableOpacity
              key={año}
              style={[styles.filterChip, { backgroundColor: añoFiltro === año ? '#4f46e5' : 'rgba(255,255,255,0.4)', borderColor: añoFiltro === año ? '#4f46e5' : 'rgba(255,255,255,0.4)' }]}
              onPress={() => setAñoFiltro(año)}
            >
              <Text style={[styles.filterChipText, { color: añoFiltro === año ? '#fff' : isDark ? '#e5e7eb' : '#464555' }]}>{año}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Filtro tipo */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow} contentContainerStyle={styles.filtersContent}>
          {TIPOS.map(tipo => (
            <TouchableOpacity
              key={tipo}
              style={[styles.filterChip, { backgroundColor: tipoFiltro === tipo ? '#00687a' : 'rgba(255,255,255,0.4)', borderColor: tipoFiltro === tipo ? '#00687a' : 'rgba(255,255,255,0.4)' }]}
              onPress={() => setTipoFiltro(tipo)}
            >
              <Text style={[styles.filterChipText, { color: tipoFiltro === tipo ? '#fff' : isDark ? '#e5e7eb' : '#464555' }]}>{tipo}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Grid de certificados */}
        {certificados.length > 0 ? (
          <View style={styles.grid}>
            {certificados.map((cert, i) => {
              const titulo = cert.titulo || cert.evento?.titulo || 'Certificado';
              const fecha = cert.fecha || (cert.fecha_asistencia
                ? format(new Date(cert.fecha_asistencia), 'd MMM, yyyy', { locale: es })
                : 'Fecha no disponible');
              const tipo = cert.tipo || cert.evento?.categoria?.nombre || 'Evento';
              const imagen = cert.imagen || cert.evento?.imagen_url || `https://placehold.co/400x200/4f46e5/white?text=${encodeURIComponent(tipo)}`;
              const color = cert.color || '#4f46e5';
              const pdfUrl = cert.certificado_url;

              return (
                <View
                  key={cert.id || i}
                  style={[styles.certCard, { width: cardWidth, backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.6)' }]}
                >
                  <View style={styles.certImgWrapper}>
                    <Image source={{ uri: imagen }} style={styles.certImg} contentFit="cover" />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.45)']} style={StyleSheet.absoluteFill} />
                    <View style={[styles.tipoBadge, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                      <Text style={styles.tipoBadgeText} numberOfLines={1}>{tipo}</Text>
                    </View>
                  </View>

                  <View style={styles.certBody}>
                    <Text style={[styles.certTitulo, { color: isDark ? '#f1f1f1' : '#111c2d' }]} numberOfLines={3}>
                      {titulo}
                    </Text>
                    <View style={styles.certFechaRow}>
                      <Ionicons name="calendar-outline" size={12} color={isDark ? '#9ca3af' : '#464555'} />
                      <Text style={[styles.certFecha, { color: isDark ? '#9ca3af' : '#464555' }]} numberOfLines={1}>
                        {fecha}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.downloadBtn, { backgroundColor: color }]}
                      onPress={() => pdfUrl && Linking.openURL(pdfUrl)}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="download-outline" size={13} color="#fff" />
                      <Text style={styles.downloadBtnText}>Descargar PDF</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: 'rgba(255,255,255,0.4)' }]}>
              <Ionicons name="trophy-outline" size={40} color={isDark ? '#9ca3af' : '#464555'} />
            </View>
            <Text style={[styles.emptyTitle, { color: isDark ? '#f1f1f1' : '#111c2d' }]}>
              Aún no tienes certificados
            </Text>
            <Text style={[styles.emptySub, { color: isDark ? '#9ca3af' : '#464555' }]}>
              Participa en eventos universitarios y obtén tus certificados de asistencia aquí.
            </Text>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  // Header — igual que CalendarScreen
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  brand: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  notifBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 24 },
  titleSection: { marginBottom: 20 },
  pageTitle: { fontSize: 30, fontWeight: '900', letterSpacing: -0.5, marginBottom: 6 },
  pageSub: { fontSize: 14, lineHeight: 20 },
  filtersRow: { marginBottom: 10 },
  filtersContent: { gap: 8, paddingBottom: 4 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterChipText: { fontSize: 12, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginTop: 8 },
  certCard: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', shadowColor: '#4f46e5', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 4, marginBottom: 4 },
  certImgWrapper: { aspectRatio: 4 / 3, width: '100%', position: 'relative' },
  certImg: { width: '100%', height: '100%' },
  tipoBadge: { position: 'absolute', top: 8, right: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  tipoBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  certBody: { padding: 12, gap: 8 },
  certTitulo: { fontSize: 13, fontWeight: '700', lineHeight: 18 },
  certFechaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  certFecha: { fontSize: 11, flex: 1 },
  downloadBtn: { paddingVertical: 9, borderRadius: 20, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6, shadowColor: '#4f46e5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  downloadBtnText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyIcon: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '800' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 280 },
});
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, useColorScheme, Linking } from 'react-native';
import { Image } from 'expo-image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuthStore } from '@/store/authStore';
import { asistenciaService } from '@/services/asistencia';
import { Colors } from '@/constants/Colors';

export default function CertificatesScreen() {
  const { alumno } = useAuthStore();
  const [certificados, setCertificados] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const isDark = useColorScheme() === 'dark';
  const s = isDark ? dark : light;

  useEffect(() => {
    if (alumno) {
      asistenciaService.getCertificadosAlumno(alumno.id)
        .then(setCertificados)
        .finally(() => setLoading(false));
    }
  }, [alumno]);

  return (
    <ScrollView style={[styles.container, s.bg]} showsVerticalScrollIndicator={false}>
      <View style={[styles.header, s.surface]}>
        <Text style={[styles.title, s.text]}>Mis Certificados</Text>
        <Text style={[styles.sub, s.textSecondary]}>Obtén y descarga tus logros académicos</Text>
      </View>

      <View style={styles.content}>
        {/* Resumen */}
        <View style={[styles.summaryCard, s.card]}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNum, { color: Colors.primary }]}>{certificados.length}</Text>
            <Text style={[styles.summaryLabel, s.textSecondary]}>Certificados</Text>
          </View>
          <View style={[styles.summaryDivider, s.divider]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNum, { color: Colors.success }]}>
              {new Set(certificados.map(c => c.evento?.categoria?.nombre)).size}
            </Text>
            <Text style={[styles.summaryLabel, s.textSecondary]}>Categorías</Text>
          </View>
          <View style={[styles.summaryDivider, s.divider]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNum, { color: Colors.accent }]}>
              {new Date().getFullYear()}
            </Text>
            <Text style={[styles.summaryLabel, s.textSecondary]}>Año actual</Text>
          </View>
        </View>

        {/* Lista */}
        {certificados.length === 0 && !loading ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 56 }}>🎓</Text>
            <Text style={[styles.emptyTitle, s.text]}>Aún no tienes certificados</Text>
            <Text style={[styles.emptySub, s.textSecondary]}>Asiste a eventos para obtener tus certificados de participación</Text>
          </View>
        ) : (
          certificados.map(cert => (
            <View key={cert.id} style={[styles.certCard, s.card]}>
              <Image
                source={{ uri: cert.evento?.imagen_url || 'https://placehold.co/120x80/6C47FF/white?text=Cert' }}
                style={styles.certImg} contentFit="cover" />
              <View style={styles.certInfo}>
                <View style={[styles.certBadge, { backgroundColor: cert.evento?.categoria?.color_hex + '22' || Colors.primary + '22' }]}>
                  <Text style={[styles.certBadgeText, { color: cert.evento?.categoria?.color_hex || Colors.primary }]}>
                    {cert.evento?.categoria?.nombre || 'Evento'}
                  </Text>
                </View>
                <Text style={[styles.certTitulo, s.text]} numberOfLines={2}>{cert.evento?.titulo}</Text>
                <Text style={[styles.certFecha, s.textSecondary]}>
                  {cert.fecha_asistencia ? format(new Date(cert.fecha_asistencia), "d MMM yyyy", { locale: es }) : 'Fecha no disponible'}
                </Text>
                {cert.calificacion && (
                  <Text style={[styles.certCalif, { color: Colors.warning }]}>★ {cert.calificacion.toFixed(1)}</Text>
                )}
                {cert.certificado_url && (
                  <TouchableOpacity style={styles.downloadBtn} onPress={() => Linking.openURL(cert.certificado_url)}>
                    <Text style={styles.downloadText}>⬇ Descargar PDF</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  sub: { fontSize: 14 },
  content: { padding: 20 },
  summaryCard: { flexDirection: 'row', borderRadius: 16, padding: 20, marginBottom: 24, alignItems: 'center' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryNum: { fontSize: 28, fontWeight: '800' },
  summaryLabel: { fontSize: 12, marginTop: 2 },
  summaryDivider: { width: 1, height: 40 },
  certCard: { flexDirection: 'row', borderRadius: 14, overflow: 'hidden', marginBottom: 14, gap: 14, padding: 12 },
  certImg: { width: 90, height: 90, borderRadius: 10 },
  certInfo: { flex: 1, gap: 4 },
  certBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  certBadgeText: { fontSize: 10, fontWeight: '700' },
  certTitulo: { fontSize: 14, fontWeight: '700', lineHeight: 19 },
  certFecha: { fontSize: 12 },
  certCalif: { fontSize: 12, fontWeight: '600' },
  downloadBtn: { marginTop: 6, backgroundColor: Colors.primary + '15', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, alignSelf: 'flex-start' },
  downloadText: { color: Colors.primary, fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});

const light = StyleSheet.create({ bg: { backgroundColor: Colors.background }, surface: { backgroundColor: Colors.surface }, text: { color: Colors.text }, textSecondary: { color: Colors.textSecondary }, card: { backgroundColor: Colors.card }, divider: { backgroundColor: Colors.border } });
const dark = StyleSheet.create({ bg: { backgroundColor: Colors.backgroundDark }, surface: { backgroundColor: Colors.surfaceDark }, text: { color: '#F1F1F1' }, textSecondary: { color: '#9CA3AF' }, card: { backgroundColor: Colors.cardDark }, divider: { backgroundColor: Colors.borderDark } });
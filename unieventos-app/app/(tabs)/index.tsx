import React, { useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  useColorScheme, RefreshControl, useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { useEventosStore } from '@/store/eventosStore';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const { user } = useAuthStore();
  const { eventos, destacados, fetchEventos, fetchDestacados, loading } = useEventosStore();
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();

  const PADDING_H        = Math.round(width * 0.055);
  const CONTENT_W        = width - PADDING_H * 2;
  const REC_CARD_W       = Math.round(width * 0.58);
  const REC_CARD_IMG_H   = Math.round(REC_CARD_W * 0.55);
  const FEATURED_IMG_H   = Math.round(CONTENT_W * 0.38);
  const AVATAR_SIZE      = Math.round(width * 0.096);
  const WELCOME_FONT     = Math.round(width * 0.074);
  const SECTION_FONT     = Math.round(width * 0.05);

  const bg      = isDark ? Colors.backgroundDark : Colors.background;
  const surface = isDark ? Colors.surfaceDark    : Colors.surface;
  const border  = isDark ? Colors.borderDark     : Colors.border;
  const text    = isDark ? '#F1F1F1'             : Colors.text;
  const textSec = Colors.textSecondary;

  useEffect(() => {
    fetchEventos();
    fetchDestacados();
  }, []);

  const eventosHoy = eventos.filter(e =>
    new Date(e.fecha_inicio).toDateString() === new Date().toDateString()
  );

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>

      {/* ── Header ── */}
      <View style={[styles.header, { paddingHorizontal: PADDING_H, paddingTop: insets.top + 10, backgroundColor: surface, borderBottomColor: border }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.avatarWrap, { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, borderColor: Colors.primary }]}>
            <Image
              source={{ uri: user?.avatar_url || `https://ui-avatars.com/api/?name=${user?.nombre || 'U'}&background=6C47FF&color=fff` }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
            />
          </View>
          <Text style={[styles.brand, { color: Colors.primary, fontSize: Math.round(width * 0.052) }]}>
            UniEvents
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, backgroundColor: Colors.primaryLight }]}
          accessibilityLabel="Notificaciones"
        >
          <Ionicons name="notifications-outline" size={Math.round(AVATAR_SIZE * 0.52)} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingHorizontal: PADDING_H, paddingBottom: insets.bottom + height * 0.1 }]}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => { fetchEventos(); fetchDestacados(); }}
            tintColor={Colors.primary}
          />
        }
      >

        {/* ── Bienvenida ── */}
        <View style={styles.welcomeSection}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[styles.welcomeTitle, { color: Colors.primary, fontSize: WELCOME_FONT }]}>
              Hola, {user?.nombre || 'Estudiante'}
            </Text>
            <Ionicons name="hand-right-outline" size={WELCOME_FONT} color={Colors.primary} />
          </View>
          <Text style={[styles.welcomeSub, { color: textSec, fontSize: Math.round(width * 0.038) }]}>
            Explora lo que está pasando hoy en tu campus.
          </Text>
        </View>

        {/* ── Bento Grid ── */}
        <View style={[styles.bentoGrid, { gap: Math.round(height * 0.018) }]}>

          {/* Hoy en Agenda */}
          <View style={[styles.glassCard, { backgroundColor: surface, borderColor: border, padding: Math.round(PADDING_H * 0.9) }]}>
            <View style={styles.agendaHeader}>
              <View style={[styles.agendaBadge, { backgroundColor: Colors.primaryLight }]}>
                <Text style={[styles.agendaBadgeText, { color: Colors.primary }]}>HOY EN AGENDA</Text>
              </View>
              <Text style={[styles.agendaCount, { color: textSec }]}>
                {eventosHoy.length > 0 ? `${eventosHoy.length} evento${eventosHoy.length > 1 ? 's' : ''}` : 'Sin eventos'}
              </Text>
            </View>

            {eventosHoy.length > 0 ? (
              eventosHoy.slice(0, 2).map((e, i) => {
                const accentColor = i === 0 ? Colors.primary : Colors.accent;
                return (
                  <TouchableOpacity
                    key={e.id}
                    style={[styles.agendaItem, { backgroundColor: accentColor + '12', borderColor: accentColor + '30' }]}
                    onPress={() => router.push(`/events/${e.id}` as any)}
                    activeOpacity={0.85}
                  >
                    <View style={[styles.agendaDateBox, { backgroundColor: accentColor, width: Math.round(width * 0.115), height: Math.round(width * 0.115), borderRadius: Math.round(width * 0.028) }]}>
                      <Text style={styles.agendaDateMon}>
                        {format(new Date(e.fecha_inicio), 'MMM', { locale: es }).toUpperCase()}
                      </Text>
                      <Text style={[styles.agendaDateNum, { fontSize: Math.round(width * 0.048) }]}>
                        {format(new Date(e.fecha_inicio), 'd')}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.agendaItemTitle, { color: text, fontSize: Math.round(width * 0.036) }]} numberOfLines={1}>
                        {e.titulo}
                      </Text>
                      <View style={styles.agendaMetaRow}>
                        <Ionicons name="time-outline" size={11} color={textSec} />
                        <Text style={[styles.agendaMeta, { color: textSec }]}>
                          {format(new Date(e.fecha_inicio), 'HH:mm')} · {e.ubicacion || e.modalidad}
                        </Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={textSec} />
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={[styles.emptyAgenda, { paddingVertical: Math.round(height * 0.025) }]}>
                <Ionicons name="calendar-outline" size={Math.round(width * 0.09)} color={textSec} />
                <Text style={[styles.emptyText, { color: textSec, fontSize: Math.round(width * 0.034) }]}>
                  No hay eventos para hoy
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.verCalendario, { marginTop: Math.round(height * 0.015) }]}
              onPress={() => router.push('/(tabs)/calendar' as any)}
            >
              <Text style={[styles.verCalText, { color: Colors.primary, fontSize: Math.round(width * 0.033) }]}>
                Ver calendario completo
              </Text>
              <Ionicons name="arrow-forward" size={13} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Evento Destacado */}
          {destacados[0] && (
            <TouchableOpacity
              style={[styles.glassCard, { backgroundColor: surface, borderColor: border, overflow: 'hidden', padding: 0 }]}
              onPress={() => router.push(`/events/${destacados[0].id}` as any)}
              activeOpacity={0.88}
            >
              <View style={{ height: FEATURED_IMG_H }}>
                <Image
                  source={{ uri: destacados[0].imagen_url || 'https://placehold.co/400x200/6C47FF/white?text=Destacado' }}
                  style={StyleSheet.absoluteFillObject}
                  contentFit="cover"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.55)']}
                  style={StyleSheet.absoluteFillObject}
                />
                <View style={[styles.featuredBadge, { backgroundColor: Colors.primary }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="star" size={10} color="#fff" />
                    <Text style={styles.featuredBadgeText}>Destacado</Text>
                  </View>
                </View>
              </View>
              <View style={[styles.featuredBody, { padding: Math.round(PADDING_H * 0.85) }]}>
                <Text style={[styles.featuredTitle, { color: Colors.primary, fontSize: Math.round(width * 0.04) }]} numberOfLines={1}>
                  {destacados[0].titulo}
                </Text>
                <Text style={[styles.featuredDesc, { color: textSec, fontSize: Math.round(width * 0.032) }]} numberOfLines={2}>
                  {destacados[0].descripcion || 'Evento académico destacado'}
                </Text>
                <View style={[styles.featuredBtn, { backgroundColor: Colors.accent, marginTop: Math.round(height * 0.012) }]}>
                  <Text style={[styles.featuredBtnText, { fontSize: Math.round(width * 0.033) }]}>Ver detalles</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Recomendados ── */}
        <View style={[styles.section, { marginBottom: Math.round(height * 0.035) }]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: text, fontSize: SECTION_FONT }]}>Recomendado para ti</Text>
              <Text style={[styles.sectionSub, { color: textSec, fontSize: Math.round(width * 0.033) }]}>
                Próximos eventos académicos
              </Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore' as any)}>
              <Text style={[styles.verTodo, { color: Colors.primary, fontSize: Math.round(width * 0.033) }]}>Ver todo</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -PADDING_H }}
            contentContainerStyle={{ paddingHorizontal: PADDING_H, gap: Math.round(width * 0.032) }}
          >
            {eventos.slice(0, 5).map((e, i) => {
              const tagPalette = [
                { bg: Colors.accent + '22', text: Colors.accent,   border: Colors.accent + '40' },
                { bg: Colors.primary + '18', text: Colors.primary, border: Colors.primary + '35' },
                { bg: Colors.warning + '22', text: Colors.warning, border: Colors.warning + '40' },
              ];
              const tc = tagPalette[i % 3];
              return (
                <TouchableOpacity
                  key={e.id}
                  style={[styles.recCard, { width: REC_CARD_W, backgroundColor: surface, borderColor: border }]}
                  onPress={() => router.push(`/events/${e.id}` as any)}
                  activeOpacity={0.85}
                >
                  <View style={{ height: REC_CARD_IMG_H }}>
                    <Image
                      source={{ uri: e.imagen_url || `https://placehold.co/280x160/6C47FF/white?text=${encodeURIComponent(e.titulo.slice(0, 10))}` }}
                      style={StyleSheet.absoluteFillObject}
                      contentFit="cover"
                    />
                    <LinearGradient
                      colors={['transparent', isDark ? 'rgba(30,30,53,0.85)' : 'rgba(249,249,255,0.85)']}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <View style={[styles.recTag, { backgroundColor: tc.bg, borderColor: tc.border }]}>
                      <Text style={[styles.recTagText, { color: tc.text }]}>
                        {e.categoria?.nombre || e.modalidad}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.recBody, { padding: Math.round(width * 0.036) }]}>
                    <Text style={[styles.recTitle, { color: text, fontSize: Math.round(width * 0.038) }]} numberOfLines={1}>
                      {e.titulo}
                    </Text>
                    <View style={styles.recMetaRow}>
                      <Ionicons name="location-outline" size={11} color={textSec} />
                      <Text style={[styles.recMeta, { color: textSec, fontSize: Math.round(width * 0.029) }]} numberOfLines={1}>
                        {e.ubicacion || (e.modalidad === 'virtual' ? 'Online' : 'Ver detalles')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Certificados ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: text, fontSize: SECTION_FONT, marginBottom: Math.round(height * 0.016) }]}>
            Certificados Recientes
          </Text>
          <View style={{ gap: Math.round(height * 0.012) }}>
            {[
              { titulo: 'Intro a Machine Learning',    fecha: '12 Oct, 2024', color: Colors.primary },
              { titulo: 'Gestión de Proyectos Ágiles', fecha: '05 Oct, 2024', color: Colors.accent },
            ].map((cert, i) => (
              <View
                key={i}
                style={[styles.certItem, { backgroundColor: surface, borderColor: border, borderLeftColor: cert.color, padding: Math.round(width * 0.038), gap: Math.round(width * 0.036) }]}
              >
                <View style={[styles.certIcon, { backgroundColor: cert.color + '18', width: Math.round(width * 0.1), height: Math.round(width * 0.1), borderRadius: Math.round(width * 0.05) }]}>
                  <Ionicons name="ribbon-outline" size={Math.round(width * 0.055)} color={cert.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.certTitle, { color: text, fontSize: Math.round(width * 0.036) }]}>
                    {cert.titulo}
                  </Text>
                  <Text style={[styles.certDate, { color: textSec, fontSize: Math.round(width * 0.03) }]}>
                    Emitido: {cert.fecha}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.downloadBtn, { width: Math.round(width * 0.092), height: Math.round(width * 0.092), borderRadius: Math.round(width * 0.046), backgroundColor: Colors.primaryLight }]}
                  accessibilityLabel={`Descargar certificado ${cert.titulo}`}
                >
                  <Ionicons name="download-outline" size={Math.round(width * 0.048)} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottomWidth: 1 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatarWrap: { borderWidth: 2, overflow: 'hidden' },
  brand: { fontWeight: '900', letterSpacing: -0.5 },
  notifBtn: { alignItems: 'center', justifyContent: 'center' },
  content: { paddingTop: 24 },
  welcomeSection: { marginBottom: 24 },
  welcomeTitle: { fontWeight: '900', letterSpacing: -0.5 },
  welcomeSub: { marginTop: 4 },
  bentoGrid: { marginBottom: 32 },
  glassCard: { borderRadius: 16, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
  agendaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  agendaBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  agendaBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  agendaCount: { fontSize: 12 },
  agendaItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 8, borderWidth: 1 },
  agendaDateBox: { alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  agendaDateMon: { color: '#fff', fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
  agendaDateNum: { color: '#fff', fontWeight: '900', lineHeight: 22 },
  agendaItemTitle: { fontWeight: '700', marginBottom: 3 },
  agendaMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  agendaMeta: { fontSize: 11 },
  emptyAgenda: { alignItems: 'center', gap: 8 },
  emptyText: { fontWeight: '500' },
  verCalendario: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verCalText: { fontWeight: '700' },
  featuredBadge: { position: 'absolute', bottom: 10, left: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  featuredBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  featuredBody: {},
  featuredTitle: { fontWeight: '800', marginBottom: 4 },
  featuredDesc: { lineHeight: 18 },
  featuredBtn: { paddingVertical: 9, borderRadius: 20, alignItems: 'center' },
  featuredBtnText: { color: '#fff', fontWeight: '700' },
  section: {},
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 },
  sectionTitle: { fontWeight: '800' },
  sectionSub: { marginTop: 2 },
  verTodo: { fontWeight: '700' },
  recCard: { borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
  recTag: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  recTagText: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  recBody: {},
  recTitle: { fontWeight: '700', marginBottom: 4 },
  recMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  recMeta: {},
  certItem: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderLeftWidth: 4, borderWidth: 1 },
  certIcon: { alignItems: 'center', justifyContent: 'center' },
  certTitle: { fontWeight: '600' },
  certDate: { marginTop: 2 },
  downloadBtn: { alignItems: 'center', justifyContent: 'center' },
});
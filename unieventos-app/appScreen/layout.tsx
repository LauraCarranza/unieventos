import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { Colors } from '@/constants/Colors';

const INTERESES = ['Investigación Académica', 'Desarrollo Fullstack', 'Innovación Social'];

const HABILIDADES = [
  { icon: 'laptop-outline', titulo: 'Python & SQL', sub: 'Avanzado • 4 proyectos', color: Colors.primary },
  { icon: 'mic-outline', titulo: 'Oratoria y Debate', sub: 'Intermedio • Certificado', color: '#00687a' },
  { icon: 'people-outline', titulo: 'Liderazgo', sub: 'Presidente de Círculo IEEE', color: '#7e3000' },
  { icon: 'globe-outline', titulo: 'Inglés C1', sub: 'TOEFL iBT 105', color: '#3525cd' },
];

const CERTS_DESTACADOS = [
  { titulo: 'Data Science Fundamentals', org: 'IBM Academic Cloud • 2023', icon: 'trophy-outline', color: Colors.primary },
  { titulo: 'Gestión de Proyectos Ágiles', org: 'Google Career Certs • 2024', icon: 'medal-outline', color: '#00687a' },
];

const STATS = [
  { valor: '24',    label: 'EVENTOS',  color: '#3525cd', icon: 'calendar-outline' },
  { valor: '850',   label: 'PUNTOS',   color: '#00687a', icon: 'star-outline' },
  { valor: '12',    label: 'TALLERES', color: '#7e3000', icon: 'construct-outline' },
  { valor: 'Top 5%', label: 'RANGO',  color: Colors.primary, icon: 'podium-outline' },
];

export default function ProfileScreen() {
  const { user, alumno, signOut } = useAuthStore();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDark = useColorScheme() === 'dark';

  const textPrimary   = isDark ? '#F1F1F1' : Colors.text;
  const textSecondary = isDark ? '#9CA3AF' : Colors.textSecondary;
  const cardBg        = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.65)';
  const cardBorder    = isDark ? Colors.borderDark : Colors.border;

  const nombre     = user ? `${user.nombre} ${user.apellido}` : 'Estudiante UniEvents';
  const carrera    = alumno?.carrera || 'Ingeniería de Software';
  const universidad = alumno?.universidad?.nombre_institucion || 'Universidad Peruana';
  const avatarUri  = user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=4f46e5&color=fff&size=128`;

  const statCardWidth = (width - 40 - 12) / 2;

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0f0f1a' : '#f4f3ff' }]}>
      {/* Fondo degradado suave */}
      <LinearGradient
        colors={isDark
          ? ['#16103a', '#0f0f1a', '#001a1f']
          : ['#ede9fe', '#f4f3ff', '#d1faf5']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* ── Header — igual que CalendarScreen ── */}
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

        {/* ── Hero card ── */}
        <View style={[styles.heroCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          {/* Banner con gradiente de marca */}
          <LinearGradient
            colors={['#3525cd', '#4f46e5', '#00b5d8']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.heroBanner}
          >
            {/* Círculos decorativos */}
            <View style={styles.bannerCircle1} />
            <View style={styles.bannerCircle2} />
          </LinearGradient>

          <View style={styles.heroBody}>
            {/* Avatar solapado */}
            <View style={styles.heroAvatarWrapper}>
              <Image source={{ uri: avatarUri }} style={styles.heroAvatar} contentFit="cover" />
              <View style={styles.onlineDot} />
            </View>

            <View style={styles.heroMeta}>
              <Text style={[styles.heroNombre, { color: textPrimary }]}>{nombre}</Text>
              <View style={styles.carreraRow}>
                <Ionicons name="school-outline" size={13} color={Colors.primary} />
                <Text style={[styles.heroCarrera, { color: Colors.primary }]}>{carrera}</Text>
              </View>
              <Text style={[styles.heroUniv, { color: textSecondary }]} numberOfLines={1}>{universidad}</Text>
            </View>

            <TouchableOpacity style={styles.editBtn} activeOpacity={0.85}>
              <Ionicons name="pencil-outline" size={13} color="#fff" />
              <Text style={styles.editBtnText}>Editar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Stats bento 2×2 ── */}
        <View style={styles.statsGrid}>
          {STATS.map((s, i) => (
            <View
              key={i}
              style={[
                styles.statCard,
                {
                  backgroundColor: cardBg,
                  borderColor: cardBorder,
                  width: statCardWidth,
                },
              ]}
            >
              <View style={[styles.statIconBox, { backgroundColor: s.color + '18' }]}>
                <Ionicons name={s.icon as any} size={18} color={s.color} />
              </View>
              <Text style={[styles.statValor, { color: s.color }]}>{s.valor}</Text>
              <Text style={[styles.statLabel, { color: textSecondary }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Sobre mí ── */}
        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionIconBox, { backgroundColor: Colors.primary + '18' }]}>
              <Ionicons name="person-outline" size={16} color={Colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: textPrimary }]}>Sobre mí</Text>
          </View>
          <Text style={[styles.bio, { color: textSecondary }]}>
            Estudiante apasionado por el desarrollo de soluciones tecnológicas escalables y la inteligencia artificial. Mi meta es transformar la educación universitaria en el Perú mediante ecosistemas digitales que fomenten el networking y el aprendizaje colaborativo.
          </Text>
          <View style={styles.interesesRow}>
            {INTERESES.map((interes, i) => {
              const colors = [Colors.primary, '#00687a', '#7e3000'];
              return (
                <View key={i} style={[styles.interesBadge, { borderColor: colors[i % 3] + '70', backgroundColor: colors[i % 3] + '14' }]}>
                  <Text style={[styles.interesText, { color: colors[i % 3] }]}>{interes}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* ── Habilidades ── */}
        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionIconBox, { backgroundColor: '#00687a18' }]}>
              <Ionicons name="flash-outline" size={16} color="#00687a" />
            </View>
            <Text style={[styles.sectionTitle, { color: textPrimary }]}>Habilidades</Text>
          </View>
          <View style={styles.habilidadesGrid}>
            {HABILIDADES.map((h, i) => (
              <View
                key={i}
                style={[
                  styles.habilidadCard,
                  {
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#fff',
                    borderColor: h.color + '30',
                    width: (width - 72) / 2,
                  },
                ]}
              >
                <View style={[styles.habilidadIcon, { backgroundColor: h.color + '15' }]}>
                  <Ionicons name={h.icon as any} size={20} color={h.color} />
                </View>
                <Text style={[styles.habilidadTitulo, { color: textPrimary }]} numberOfLines={1}>{h.titulo}</Text>
                <Text style={[styles.habilidadSub, { color: textSecondary }]} numberOfLines={1}>{h.sub}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Certificados destacados ── */}
        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={[styles.sectionTitleRow, { marginBottom: 14 }]}>
            <View style={[styles.sectionIconBox, { backgroundColor: '#7e300018' }]}>
              <Ionicons name="ribbon-outline" size={16} color="#7e3000" />
            </View>
            <Text style={[styles.sectionTitle, { color: textPrimary, marginBottom: 0 }]}>Certificados</Text>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/certificates' as any)}
              style={styles.verTodosBtn}
            >
              <Text style={{ color: Colors.primary, fontSize: 12, fontWeight: '700' }}>Ver todos</Text>
              <Ionicons name="arrow-forward" size={12} color={Colors.primary} />
            </TouchableOpacity>
          </View>
          {CERTS_DESTACADOS.map((c, i) => (
            <View key={i} style={[styles.certCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#fff', borderColor: c.color + '30' }]}>
              <View style={[styles.certIconBox, { backgroundColor: c.color + '15' }]}>
                <Ionicons name={c.icon as any} size={26} color={c.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.certTitulo, { color: textPrimary }]} numberOfLines={1}>{c.titulo}</Text>
                <Text style={[styles.certOrg, { color: textSecondary }]}>{c.org}</Text>
              </View>
              <Ionicons name="chevron-forward" size={15} color={textSecondary} />
            </View>
          ))}
        </View>

        {/* ── Cerrar sesión ── */}
        <TouchableOpacity style={styles.logoutBtn} onPress={signOut} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={18} color="#ef4444" />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header — idéntico al CalendarScreen
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  brand:    { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  notifBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },

  content: { paddingHorizontal: 20, paddingTop: 20 },

  // Hero
  heroCard: { borderRadius: 20, overflow: 'hidden', marginBottom: 16, borderWidth: 1 },
  heroBanner: { height: 90, position: 'relative' },
  bannerCircle1: { position: 'absolute', top: -30, right: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.08)' },
  bannerCircle2: { position: 'absolute', bottom: -20, right: 60, width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.06)' },
  heroBody: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 0, flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  heroAvatarWrapper: { marginTop: -44 },
  heroAvatar: { width: 88, height: 88, borderRadius: 44, borderWidth: 4, borderColor: '#fff' },
  onlineDot: { position: 'absolute', bottom: 4, right: 4, width: 14, height: 14, borderRadius: 7, backgroundColor: '#22c55e', borderWidth: 2, borderColor: '#fff' },
  heroMeta: { flex: 1, paddingTop: 8 },
  heroNombre: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  carreraRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  heroCarrera: { fontSize: 13, fontWeight: '700' },
  heroUniv: { fontSize: 11, fontWeight: '600', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.3 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, alignSelf: 'flex-end', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  editBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  statCard: { borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, gap: 6 },
  statIconBox: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  statValor: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  statLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },

  // Sections
  section: { borderRadius: 20, padding: 18, marginBottom: 16, borderWidth: 1 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionIconBox: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', flex: 1 },
  verTodosBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },

  // Bio
  bio: { fontSize: 14, lineHeight: 22, marginBottom: 14 },
  interesesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  interesBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  interesText: { fontSize: 12, fontWeight: '600' },

  // Habilidades
  habilidadesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  habilidadCard: { padding: 12, borderRadius: 14, borderWidth: 1, gap: 6 },
  habilidadIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  habilidadTitulo: { fontSize: 13, fontWeight: '700' },
  habilidadSub: { fontSize: 11 },

  // Certs
  certCard: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1 },
  certIconBox: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  certTitulo: { fontSize: 14, fontWeight: '700' },
  certOrg: { fontSize: 11, marginTop: 2 },

  // Logout
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 20, borderWidth: 1.5, borderColor: '#ef444460', paddingVertical: 14, marginBottom: 8 },
  logoutText: { color: '#ef4444', fontWeight: '700', fontSize: 14 },
});
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  useColorScheme,
  StatusBar,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format, addMonths, subMonths, getDaysInMonth, getDay, startOfMonth } from "date-fns";
import { es } from "date-fns/locale";
import { Colors } from "@/constants/Colors";
import {
  CalendarEvento,
  getEventosMes,
  agruparEventosPorDia,
  getEventosDia,
  getRecordatoriosPróximos,
  Reminder,
} from "@/services/calendarService";
import { EventCard } from "@/components/eventCard";
import { useRouter } from "expo-router";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DAY_LABELS = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];

/** Construye el array de días del mes con nulls de offset inicial.
 *  getDay() devuelve 0=domingo; lo convertimos a lunes=0. */
function buildCalendarGrid(year: number, month: number): (number | null)[] {
  const firstDay = startOfMonth(new Date(year, month - 1));
  // getDay: 0=sun,1=mon…6=sat → convertir a lunes=0
  const offset = (getDay(firstDay) + 6) % 7;
  const total = getDaysInMonth(firstDay);
  const grid: (number | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= total; d++) grid.push(d);
  return grid;
}

function formatMinutos(min: number): string {
  if (min < 60) return `Inicia en ${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `En ${h}h ${m}min` : `En ${h} hora${h > 1 ? "s" : ""}`;
}

// ─── Sub-componente: celda de día ─────────────────────────────────────────────

const CalendarDay = ({
  day,
  cellSize,
  isActive,
  isToday,
  dotColor,
  isDark,
  onPress,
}: {
  day: number | null;
  cellSize: number;
  isActive: boolean;
  isToday: boolean;
  dotColor?: string;
  isDark: boolean;
  onPress: (day: number) => void;
}) => {
  if (!day) return <View style={{ width: cellSize, height: cellSize }} />;
  const inner = Math.min(cellSize - 6, 38);

  return (
    <TouchableOpacity
      style={{ width: cellSize, height: cellSize, alignItems: "center", justifyContent: "center" }}
      onPress={() => onPress(day)}
      activeOpacity={0.7}
    >
      <View
        style={[
          { width: inner, height: inner, borderRadius: inner / 2, alignItems: "center", justifyContent: "center" },
          isActive && { backgroundColor: Colors.primary, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.35, shadowRadius: 6, elevation: 4 },
          !isActive && isToday && { borderWidth: 1.5, borderColor: Colors.primary },
        ]}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: isActive || isToday ? "700" : "500",
            color: isActive ? "#fff" : isToday ? Colors.primary : isDark ? "#E5E7EB" : Colors.text,
          }}
        >
          {day}
        </Text>
      </View>
      {dotColor && !isActive && (
        <View style={{ position: "absolute", bottom: 3, width: 4, height: 4, borderRadius: 2, backgroundColor: dotColor }} />
      )}
    </TouchableOpacity>
  );
};

// ─── Sub-componente: card de agenda ──────────────────────────────────────────

const AgendaCard = ({
  evento,
  isDark,
  onPress,
}: {
  evento: CalendarEvento;
  isDark: boolean;
  onPress: () => void;
}) => {
  const hora = format(new Date(evento.fecha_inicio), "HH:mm");
  const period = new Date(evento.fecha_inicio).getHours() < 12 ? "AM" : "PM";
  const color = evento.color_hex || Colors.primary;

  return (
    <TouchableOpacity
      style={[
        styles.agendaCard,
        { backgroundColor: isDark ? Colors.cardDark : Colors.card, borderColor: isDark ? Colors.borderDark : Colors.border },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={[styles.agendaAccent, { backgroundColor: color }]} />
      <View style={styles.agendaTimeBlock}>
        <Text style={[styles.agendaTime, { color: Colors.primary }]}>{hora}</Text>
        <Text style={[styles.agendaPeriod, { color: Colors.textSecondary }]}>{period}</Text>
      </View>
      <View style={[styles.agendaDivider, { backgroundColor: isDark ? Colors.borderDark : Colors.border }]} />
      <View style={styles.agendaContent}>
        <View style={[styles.categoryBadge, { borderColor: color + "50", backgroundColor: color + "18" }]}>
          <Text style={[styles.categoryText, { color }]}>{evento.categoria?.toUpperCase()}</Text>
        </View>
        <Text style={[styles.agendaTitle, { color: isDark ? "#F1F1F1" : Colors.text }]} numberOfLines={2}>
          {evento.titulo}
        </Text>
        <View style={styles.agendaMeta}>
          <View style={styles.locationRow}>
            <Ionicons name={evento.modalidad === "virtual" ? "videocam-outline" : "location-outline"} size={13} color={Colors.textSecondary} />
            <Text style={[styles.locationText, { color: Colors.textSecondary }]} numberOfLines={1}>
              {evento.modalidad === "virtual" ? "Online" : evento.ubicacion || "Por confirmar"}
            </Text>
          </View>
          <View style={[styles.precioBadge, { backgroundColor: evento.es_gratuito ? Colors.success + "20" : Colors.primary + "20" }]}>
            <Text style={[styles.precioText, { color: evento.es_gratuito ? Colors.success : Colors.primary }]}>
              {evento.es_gratuito ? "Gratis" : `S/ ${evento.precio}`}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ─── Pantalla principal ───────────────────────────────────────────────────────

export default function CalendarScreen() {
  const { width, height } = useWindowDimensions();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const router = useRouter();

  // Responsivo
  const PADDING_H = Math.round(width * 0.055);
  const CONTENT_WIDTH = width - PADDING_H * 2;
  const CELL_SIZE = Math.floor(CONTENT_WIDTH / 7);
  const CARD_PADDING = Math.round(width * 0.04);

  // Estado
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [eventos, setEventos] = useState<CalendarEvento[]>([]);
  const [dotMap, setDotMap] = useState<Record<number, string>>({});
  const [eventosDia, setEventosDia] = useState<CalendarEvento[]>([]);
  const [recordatorios, setRecordatorios] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentDate.getMonth() && today.getFullYear() === year;
  const calendarGrid = buildCalendarGrid(year, month);
  const monthLabel = format(currentDate, "MMMM yyyy", { locale: es });

  // Carga de datos
  const loadData = useCallback(async () => {
    setLoading(true);
    const [{ eventos: evs }, { recordatorios: rems }] = await Promise.all([
      getEventosMes(year, month),
      getRecordatoriosPróximos(),
    ]);
    setEventos(evs);
    setDotMap(agruparEventosPorDia(evs));
    setEventosDia(getEventosDia(evs, selectedDay, year, month));
    setRecordatorios(rems);
    setLoading(false);
  }, [year, month, selectedDay]);

  useEffect(() => { loadData(); }, [loadData]);

  // Al cambiar día seleccionado dentro del mismo mes
  useEffect(() => {
    setEventosDia(getEventosDia(eventos, selectedDay, year, month));
  }, [selectedDay, eventos]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handlePrevMonth = () => {
    const prev = subMonths(currentDate, 1);
    setCurrentDate(prev);
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    const next = addMonths(currentDate, 1);
    setCurrentDate(next);
    setSelectedDay(1);
  };

  // Colores de tema
  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const surface = isDark ? Colors.surfaceDark : Colors.surface;
  const borderColor = isDark ? Colors.borderDark : Colors.border;
  const textColor = isDark ? "#F1F1F1" : Colors.text;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor="transparent" translucent />

      {/* ── Header ── */}
      <View style={[styles.header, { paddingHorizontal: PADDING_H, backgroundColor: surface, borderBottomColor: borderColor }]}>
        <Text style={[styles.brandName, { color: Colors.primary }]}>UniEvents</Text>
        <TouchableOpacity style={[styles.notifBtn, { backgroundColor: Colors.primaryLight }]} accessibilityLabel="Notificaciones">
          <Ionicons name="notifications-outline" size={21} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: PADDING_H, paddingTop: 24, paddingBottom: height * 0.15 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* ── Calendario ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              {monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}
            </Text>
            <View style={styles.navBtns}>
              <TouchableOpacity style={[styles.navBtn, { backgroundColor: Colors.primaryLight }]} onPress={handlePrevMonth} accessibilityLabel="Mes anterior">
                <Ionicons name="chevron-back" size={18} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.navBtn, { backgroundColor: Colors.primaryLight }]} onPress={handleNextMonth} accessibilityLabel="Mes siguiente">
                <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.calendarCard, { backgroundColor: surface, borderColor, padding: CARD_PADDING }]}>
            {/* Etiquetas */}
            <View style={styles.dayLabelsRow}>
              {DAY_LABELS.map((d) => (
                <View key={d} style={{ width: CELL_SIZE, alignItems: "center" }}>
                  <Text style={[styles.dayLabel, { color: Colors.textSecondary }]}>{d}</Text>
                </View>
              ))}
            </View>
            {/* Grid */}
            <View style={styles.calendarGrid}>
              {calendarGrid.map((day, i) => (
                <CalendarDay
                  key={i}
                  day={day}
                  cellSize={CELL_SIZE}
                  isActive={day === selectedDay}
                  isToday={isCurrentMonth && day === today.getDate()}
                  dotColor={day ? dotMap[day] : undefined}
                  isDark={isDark}
                  onPress={(d) => setSelectedDay(d)}
                />
              ))}
            </View>
          </View>
        </View>

        {/* ── Recordatorios ── */}
        {recordatorios.length > 0 && (
          <View style={styles.section}>
            <View style={styles.reminderHeader}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Recordatorios</Text>
              <View style={[styles.todayBadge, { backgroundColor: Colors.error + "20" }]}>
                <Text style={[styles.todayBadgeText, { color: Colors.error }]}>HOY</Text>
              </View>
            </View>
            {recordatorios.map((rem) => (
              <TouchableOpacity
                key={rem.id}
                style={[styles.reminderCard, { backgroundColor: surface, borderColor, borderLeftColor: Colors.primary }]}
                onPress={() => router.push(`/events/${rem.evento_id}`)}
                activeOpacity={0.85}
              >
                <View style={[styles.reminderIcon, { backgroundColor: Colors.primaryLight }]}>
                  <Ionicons name="timer-outline" size={22} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.reminderTitle, { color: textColor }]} numberOfLines={1}>
                    {rem.titulo}
                  </Text>
                  <View style={styles.reminderSubRow}>
                    <Ionicons name="time-outline" size={13} color={Colors.textSecondary} />
                    <Text style={[styles.reminderSub, { color: Colors.textSecondary }]}>
                      {formatMinutos(rem.minutos_restantes)}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ── Agenda del día ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              {isCurrentMonth && selectedDay === today.getDate()
                ? "Agenda de hoy"
                : `Agenda del ${selectedDay}`}
            </Text>
            <TouchableOpacity onPress={() => router.push("/explore")} accessibilityLabel="Ver todos los eventos">
              <Text style={[styles.verTodo, { color: Colors.primary }]}>Ver todo</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator color={Colors.primary} style={{ marginTop: 24 }} />
          ) : eventosDia.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: surface, borderColor }]}>
              <Ionicons name="calendar-outline" size={36} color={Colors.textSecondary} />
              <Text style={[styles.emptyText, { color: Colors.textSecondary }]}>
                Sin eventos este día
              </Text>
            </View>
          ) : (
            eventosDia.map((ev) => (
              <AgendaCard
                key={ev.id}
                evento={ev}
                isDark={isDark}
                onPress={() => router.push(`/events/${ev.id}`)}
              />
            ))
          )}
        </View>
      </ScrollView>

    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1 },
  brandName: { fontSize: 20, fontWeight: "800", letterSpacing: -0.5 },
  notifBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  section: { marginBottom: 28 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: "700", letterSpacing: -0.3 },
  verTodo: { fontSize: 13, fontWeight: "700" },
  navBtns: { flexDirection: "row", gap: 8 },
  navBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  calendarCard: { borderRadius: 16, borderWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  dayLabelsRow: { flexDirection: "row", marginBottom: 6 },
  dayLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.7 },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap" },
  reminderHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  todayBadge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 },
  todayBadgeText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  reminderCard: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 16, borderWidth: 1, borderLeftWidth: 4, gap: 14, marginBottom: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  reminderIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  reminderTitle: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  reminderSubRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  reminderSub: { fontSize: 12 },
  agendaCard: { flexDirection: "row", borderRadius: 16, borderWidth: 1, marginBottom: 12, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  agendaAccent: { width: 4 },
  agendaTimeBlock: { minWidth: 56, alignItems: "center", justifyContent: "center", paddingHorizontal: 10 },
  agendaTime: { fontSize: 15, fontWeight: "800" },
  agendaPeriod: { fontSize: 10, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  agendaDivider: { width: 1, marginVertical: 14 },
  agendaContent: { flex: 1, padding: 14 },
  categoryBadge: { alignSelf: "flex-start", borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 6 },
  categoryText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase" },
  agendaTitle: { fontSize: 14, fontWeight: "700", lineHeight: 19, marginBottom: 6 },
  agendaMeta: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  locationText: { fontSize: 12 },
  precioBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  precioText: { fontSize: 11, fontWeight: "700" },
  emptyState: { alignItems: "center", justifyContent: "center", paddingVertical: 40, borderRadius: 16, borderWidth: 1, gap: 12 },
  emptyText: { fontSize: 14, fontWeight: "500" },
  bottomNavWrapper: { position: "absolute", bottom: 0, left: 0, right: 0, paddingBottom: 20, alignItems: "center" },
  bottomNav: { flexDirection: "row", justifyContent: "space-around", alignItems: "center", borderRadius: 999, paddingVertical: 10, paddingHorizontal: 8, borderWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 6 },
  navTab: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6, paddingHorizontal: 4, borderRadius: 999 },
  navLabel: { fontSize: 10, fontWeight: "600", marginTop: 3 },
});
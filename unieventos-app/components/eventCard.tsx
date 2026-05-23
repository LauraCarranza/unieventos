import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { Image } from 'expo-image';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Ionicons } from '@expo/vector-icons';
import { Evento } from '@/types';
import { Colors, MODALIDAD_COLORS, MODALIDAD_LABELS } from '@/constants/Colors';

interface Props {
  evento: Evento;
  onPress: () => void;
  variant?: 'card' | 'horizontal';
}

export const EventCard: React.FC<Props> = ({ evento, onPress, variant = 'card' }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const s = isDark ? darkStyles : lightStyles;

  const fechaFormateada = format(new Date(evento.fecha_inicio), "d MMM · HH:mm", { locale: es });
  const modalidadColor = MODALIDAD_COLORS[evento.modalidad] || Colors.primary;
  const organizador = evento.empresa?.razon_social || evento.universidad?.nombre_institucion || 'Organizador';
  const iconColor = isDark ? '#6B7280' : '#9CA3AF';

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity style={[styles.horizontal, s.card]} onPress={onPress} activeOpacity={0.85}>
        <Image source={{ uri: evento.imagen_url || 'https://placehold.co/80x80/6C47FF/white?text=E' }}
          style={styles.horizontalImg} contentFit="cover" />
        <View style={styles.horizontalInfo}>
          <View style={[styles.badge, { backgroundColor: modalidadColor + '20' }]}>
            <Text style={[styles.badgeText, { color: modalidadColor }]}>{MODALIDAD_LABELS[evento.modalidad]}</Text>
          </View>
          <Text style={[styles.titulo, s.text]} numberOfLines={2}>{evento.titulo}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={11} color={iconColor} />
            <Text style={[styles.meta, s.textSecondary]}>{fechaFormateada}</Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="business-outline" size={11} color={iconColor} />
            <Text style={[styles.meta, s.textSecondary]} numberOfLines={1}>{organizador}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={[styles.card, s.card]} onPress={onPress} activeOpacity={0.85}>
      <Image source={{ uri: evento.imagen_url || 'https://placehold.co/400x200/6C47FF/white?text=UniEventos' }}
        style={styles.cardImg} contentFit="cover" />
      <View style={[styles.modalidadBadge, { backgroundColor: modalidadColor }]}>
        <Text style={styles.modalidadText}>{MODALIDAD_LABELS[evento.modalidad]}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.categoria, { color: Colors.primary }]}>
          {evento.categoria?.nombre?.toUpperCase()}
        </Text>
        <Text style={[styles.titulo, s.text]} numberOfLines={2}>{evento.titulo}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={11} color={iconColor} />
          <Text style={[styles.meta, s.textSecondary]}>{fechaFormateada}</Text>
        </View>
        <View style={styles.footer}>
          <View style={styles.metaRow}>
            <Ionicons name="business-outline" size={11} color={iconColor} />
            <Text style={[styles.org, s.textSecondary]} numberOfLines={1}>{organizador}</Text>
          </View>
          <View style={[styles.precioBadge, { backgroundColor: evento.es_gratuito ? Colors.success + '20' : Colors.primary + '20' }]}>
            <Text style={[styles.precioText, { color: evento.es_gratuito ? Colors.success : Colors.primary }]}>
              {evento.es_gratuito ? 'Gratis' : `S/ ${evento.precio}`}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 16, overflow: 'hidden', marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  cardImg: { width: '100%', height: 160 },
  modalidadBadge: { position: 'absolute', top: 12, right: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  modalidadText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  cardBody: { padding: 14 },
  categoria: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 4 },
  titulo: { fontSize: 15, fontWeight: '700', marginBottom: 6, lineHeight: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
  meta: { fontSize: 11 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  org: { fontSize: 11, flex: 1 },
  precioBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  precioText: { fontSize: 12, fontWeight: '700' },
  horizontal: { flexDirection: 'row', borderRadius: 12, overflow: 'hidden', marginBottom: 12, padding: 12, gap: 12 },
  horizontalImg: { width: 80, height: 80, borderRadius: 10 },
  horizontalInfo: { flex: 1, gap: 4 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  badgeText: { fontSize: 10, fontWeight: '600' },
});

const lightStyles = StyleSheet.create({
  card: { backgroundColor: Colors.card },
  text: { color: Colors.text },
  textSecondary: { color: Colors.textSecondary },
});

const darkStyles = StyleSheet.create({
  card: { backgroundColor: Colors.cardDark },
  text: { color: '#F1F1F1' },
  textSecondary: { color: '#9CA3AF' },
});
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEventosStore } from '@/store/eventosStore';
import { EventCard } from '@/components/eventCard';
import { Colors } from '@/constants/Colors';

const MODALIDADES = ['Todos', 'presencial', 'virtual', 'híbrido'];

export default function ExploreScreen() {
  const router = useRouter();
  const { eventos, categorias, fetchEventos, fetchCategorias, setFilter, clearFilters, loading } = useEventosStore();
  const [search, setSearch] = useState('');
  const [modalidad, setModalidad] = useState('Todos');
  const [categoriaId, setCategoriaId] = useState<string | null>(null);
  const [soloGratis, setSoloGratis] = useState(false);
  const isDark = useColorScheme() === 'dark';
  const s = isDark ? dark : light;

  useEffect(() => { fetchCategorias(); fetchEventos(); }, []);

  const handleSearch = (text: string) => {
    setSearch(text);
    setFilter({ search: text || undefined });
  };

  const handleModalidad = (m: string) => {
    setModalidad(m);
    setFilter({ modalidad: m === 'Todos' ? undefined : m });
  };

  const handleCategoria = (id: string) => {
    const newId = categoriaId === id ? null : id;
    setCategoriaId(newId);
    setFilter({ categoria_id: newId || undefined });
  };

  return (
    <View style={[styles.container, s.bg]}>
      {/* Header */}
      <View style={[styles.header, s.surface]}>
        <Text style={[styles.title, s.text]}>Explorar eventos</Text>
        <Text style={[styles.sub, s.textSecondary]}>Encuentra tu próximo evento académico</Text>
        <View style={[styles.searchBox, s.inputBg]}>
          <Ionicons name="search" size={20} color={isDark ? '#6B7280' : '#9CA3AF'} />
          <TextInput
            style={[styles.searchInput, s.text]}
            placeholder="Buscar talleres, hackathons..."
            placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
            value={search}
            onChangeText={handleSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={18} color={isDark ? '#6B7280' : '#9CA3AF'} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Filtro modalidad */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {MODALIDADES.map(m => (
            <TouchableOpacity key={m} style={[styles.filterChip, modalidad === m && styles.filterChipActive, s.chip]} onPress={() => handleModalidad(m)}>
              <Text style={[styles.filterChipText, modalidad === m && styles.filterChipTextActive, s.chipText]}>
                {m === 'Todos' ? 'Todos' : m.charAt(0).toUpperCase() + m.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={[styles.filterChip, soloGratis && styles.filterChipActive, s.chip]} onPress={() => { setSoloGratis(!soloGratis); setFilter({ es_gratuito: !soloGratis ? true : undefined }); }}>
            <Text style={[styles.filterChipText, soloGratis && styles.filterChipTextActive, s.chipText]}>Gratis</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Categorías */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingBottom: 4 }}>
          {categorias.map(c => (
            <TouchableOpacity key={c.id}
              style={[styles.catChip, { backgroundColor: categoriaId === c.id ? c.color_hex : c.color_hex + '22', borderColor: c.color_hex }]}
              onPress={() => handleCategoria(c.id)}>
              <Text style={[styles.catChipText, { color: categoriaId === c.id ? '#fff' : c.color_hex }]}>{c.nombre}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Resultados */}
        <View style={styles.results}>
          <Text style={[styles.resultCount, s.textSecondary]}>{eventos.length} eventos encontrados</Text>
          {eventos.map(e => (
            <EventCard key={e.id} evento={e} onPress={() => router.push(`/events/${e.id}`)} />
          ))}
          {eventos.length === 0 && !loading && (
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={52} color={isDark ? '#4B5563' : '#D1D5DB'} />
              <Text style={[styles.emptyText, s.text]}>No hay eventos con esos filtros</Text>
              <TouchableOpacity onPress={() => { clearFilters(); setSearch(''); setModalidad('Todos'); setCategoriaId(null); setSoloGratis(false); }}>
                <Text style={{ color: Colors.primary, fontWeight: '600', marginTop: 8 }}>Limpiar filtros</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  sub: { fontSize: 14, marginBottom: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  searchInput: { flex: 1, fontSize: 15 },
  filtersRow: { marginTop: 16, marginBottom: 12 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5 },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontSize: 13, fontWeight: '600' },
  filterChipTextActive: { color: '#fff' },
  catChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  catChipText: { fontSize: 12, fontWeight: '600' },
  results: { paddingHorizontal: 20, marginTop: 16, paddingBottom: 100 },
  resultCount: { fontSize: 13, marginBottom: 12 },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 12 },
});

const light = StyleSheet.create({ bg: { backgroundColor: Colors.background }, surface: { backgroundColor: Colors.surface }, text: { color: Colors.text }, textSecondary: { color: Colors.textSecondary }, inputBg: { backgroundColor: Colors.background }, chip: { borderColor: Colors.border }, chipText: { color: Colors.textSecondary } });
const dark = StyleSheet.create({ bg: { backgroundColor: Colors.backgroundDark }, surface: { backgroundColor: Colors.surfaceDark }, text: { color: '#F1F1F1' }, textSecondary: { color: '#9CA3AF' }, inputBg: { backgroundColor: '#1E1E35' }, chip: { borderColor: Colors.borderDark }, chipText: { color: '#9CA3AF' } });
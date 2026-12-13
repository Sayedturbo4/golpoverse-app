import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LIBRARY_STORIES } from '../data/stories';
import { COLORS } from '../utils/theme';
import { GlassCard } from '../components/Glass';

const FILTERS = ['List', 'By Month', 'Genre', 'Author', 'Rating', 'Title'];

// Library: 27 stories, month groups, 3-column cover grid, sort filters.
export default function LibraryScreen({ navigation }) {
  const [filter, setFilter] = useState('By Month');
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState('');

  const stories = useMemo(() => {
    let list = LIBRARY_STORIES.filter((s) => (s.title + s.author).toLowerCase().includes(query.toLowerCase()));
    if (filter === 'Rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (filter === 'Title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (filter === 'Author') list = [...list].sort((a, b) => a.author.localeCompare(b.author));
    return list;
  }, [filter, query]);

  const months = [...new Set(stories.map((s) => s.month))];

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Library</Text>
      <Text style={styles.sub}>27 stories · 6 stories this year</Text>
      <TextInput style={styles.search} placeholder="Search your library…" placeholderTextColor={COLORS.textMuted} value={query} onChangeText={setQuery} />
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipActive]} onPress={() => setFilter(f)}>
            <Text style={styles.chipText}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.viewRow}>
        <TouchableOpacity onPress={() => setView('grid')}><Text style={view === 'grid' ? styles.viewActive : styles.view}>Grid</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setView('list')}><Text style={view === 'list' ? styles.viewActive : styles.view}>List</Text></TouchableOpacity>
      </View>

      {view === 'grid' ? (
        months.map((m) => (
          <View key={m}>
            <Text style={styles.month}>{m} · {stories.filter((s) => s.month === m).length} stories</Text>
            <View style={styles.grid}>
              {stories.filter((s) => s.month === m).map((s) => (
                <TouchableOpacity key={s.id} style={styles.cover} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
                  <View style={[styles.coverArt, { backgroundColor: s.color }]}><Text style={styles.coverIcon}>📖</Text></View>
                  <Text style={styles.coverTitle} numberOfLines={2}>{s.title}</Text>
                  <Text style={styles.coverMeta}>★ {s.rating}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))
      ) : (
        stories.map((s) => (
          <GlassCard key={s.id} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
            <Text style={styles.listTitle}>{s.title}</Text>
            <Text style={styles.listMeta}>{s.author} · ★ {s.rating} · {s.chapters} chapters · {s.month}</Text>
          </GlassCard>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 120 },
  title: { color: COLORS.text, fontSize: 28, fontWeight: '900' },
  sub: { color: COLORS.textMuted, marginTop: 4 },
  search: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 12, color: COLORS.text, marginTop: 14 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  chipActive: { backgroundColor: COLORS.pillActive },
  chipText: { color: COLORS.text, fontSize: 13, fontWeight: '700' },
  viewRow: { flexDirection: 'row', gap: 16, marginTop: 14 },
  view: { color: COLORS.textMuted, fontWeight: '700' },
  viewActive: { color: COLORS.text, fontWeight: '800', textDecorationLine: 'underline' },
  month: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cover: { width: '31%', marginBottom: 16 },
  coverArt: { height: 120, borderRadius: 14, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center' },
  coverIcon: { fontSize: 28 },
  coverTitle: { color: COLORS.text, fontSize: 13, fontWeight: '700', marginTop: 6 },
  coverMeta: { color: COLORS.textMuted, fontSize: 12 },
  listTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  listMeta: { color: COLORS.textMuted, marginTop: 4 },
});

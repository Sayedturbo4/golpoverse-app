import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LIBRARY_STORIES } from '../data/stories';
import { isUnlocked } from '../utils/format';
import { GlassCard } from '../components/Glass';
import { BookIcon, LockIcon } from '../components/Icon';
import { useApp } from '../context/AppContext';

const FILTERS = ['List', 'By Month', 'Genre', 'Author', 'Rating', 'Title'];

// Library: 27 stories, month groups, 3-column cover grid, sort filters.
// Every filter does something: List = list view, By Month = month groups,
// Genre = genre groups + genre chips, Author/Rating/Title = sorted grid.
// Build #9: theme-aware (was hard-coded dark).
export default function LibraryScreen({ navigation, route }) {
  const { t, unlocks, theme } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [filter, setFilter] = useState('By Month');
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState('');
  const [genreSel, setGenreSel] = useState('All');

  // Opened from Home's "Browse by mood" chip: pre-select that genre.
  useEffect(() => {
    if (route?.params?.genre) {
      setGenreSel(route.params.genre);
      setFilter('Genre');
      setView('grid');
    }
  }, [route?.params?.genre]);

  const genres = useMemo(() => ['All', ...new Set(LIBRARY_STORIES.map((s) => s.genre))], []);

  const stories = useMemo(() => {
    let list = LIBRARY_STORIES.filter((s) => (s.title + s.author).toLowerCase().includes(query.toLowerCase()));
    if (filter === 'Genre' && genreSel !== 'All') list = list.filter((s) => s.genre === genreSel);
    if (filter === 'Rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (filter === 'Title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (filter === 'Author') list = [...list].sort((a, b) => a.author.localeCompare(b.author));
    return list;
  }, [filter, query, genreSel]);

  const months = [...new Set(stories.map((s) => s.month))];
  const genreGroups = [...new Set(stories.map((s) => s.genre))];
  const grouped = filter === 'Genre';

  const onFilter = (f) => {
    setFilter(f);
    if (f === 'List') setView('list');
    else setView('grid');
  };

  const renderCover = (s) => (
    <TouchableOpacity key={s.id} style={styles.cover} activeOpacity={0.85} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
      <View style={[styles.coverArt, { backgroundColor: s.color }]}>
        <BookIcon size={28} color="rgba(255,255,255,0.92)" />
        {isUnlocked(unlocks, s.id)
          ? <Text style={styles.freeBadge}>FREE</Text>
          : <View style={styles.lockBadge}><LockIcon size={13} color="#FFFFFF" /></View>}
      </View>
      <Text style={styles.coverTitle} numberOfLines={2}>{s.title}</Text>
      <Text style={styles.coverMeta}>★ {s.rating}</Text>
    </TouchableOpacity>
  );

  const renderListRow = (s) => (
    <GlassCard key={s.id} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
      <Text style={styles.listTitle}>{s.title}</Text>
      <Text style={styles.listMeta}>{s.author} · ★ {s.rating} · {s.chapters} chapters · {s.month}</Text>
    </GlassCard>
  );

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <Text style={styles.title}>{t('libTitle')}</Text>
      <Text style={styles.sub}>{t('libSub')} · {stories.length} shown</Text>
      <TextInput style={styles.search} placeholder={t('libSearch')} placeholderTextColor={theme.textMuted} value={query} onChangeText={setQuery} />
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipActive]} activeOpacity={0.85} onPress={() => onFilter(f)}>
            <Text style={styles.chipText}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {grouped ? (
        <View style={styles.filters}>
          {genres.map((g) => (
            <TouchableOpacity key={g} style={[styles.chip, genreSel === g && styles.chipActive]} activeOpacity={0.85} onPress={() => setGenreSel(g)}>
              <Text style={styles.chipText}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
      <View style={styles.viewRow}>
        <TouchableOpacity activeOpacity={0.85} onPress={() => setView('grid')}><Text style={view === 'grid' ? styles.viewActive : styles.view}>{t('libGrid')}</Text></TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} onPress={() => setView('list')}><Text style={view === 'list' ? styles.viewActive : styles.view}>{t('libList')}</Text></TouchableOpacity>
      </View>

      {view === 'list' ? (
        stories.map(renderListRow)
      ) : grouped ? (
        genreGroups.map((g) => (
          <View key={g}>
            <Text style={styles.month}>{g} · {stories.filter((s) => s.genre === g).length} stories</Text>
            <View style={styles.grid}>{stories.filter((s) => s.genre === g).map(renderCover)}</View>
          </View>
        ))
      ) : filter === 'By Month' ? (
        months.map((m) => (
          <View key={m}>
            <Text style={styles.month}>{m} · {stories.filter((s) => s.month === m).length} stories</Text>
            <View style={styles.grid}>{stories.filter((s) => s.month === m).map(renderCover)}</View>
          </View>
        ))
      ) : (
        <View style={styles.grid}>{stories.map(renderCover)}</View>
      )}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  title: { color: theme.text, fontSize: 28, fontWeight: '900' },
  sub: { color: theme.textMuted, marginTop: 4 },
  search: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 16, padding: 12, color: theme.text, marginTop: 14 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  chipActive: { backgroundColor: theme.pillActive },
  chipText: { color: theme.text, fontSize: 13, fontWeight: '700' },
  viewRow: { flexDirection: 'row', gap: 16, marginTop: 14 },
  view: { color: theme.textMuted, fontWeight: '700' },
  viewActive: { color: theme.text, fontWeight: '800', textDecorationLine: 'underline' },
  month: { color: theme.text, fontSize: 16, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cover: { width: '31%', marginBottom: 16 },
  coverArt: { height: 120, borderRadius: 14, borderWidth: 1, borderColor: theme.rim, alignItems: 'center', justifyContent: 'center' },
  freeBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(216,185,104,0.92)', color: '#0D2B1A', fontSize: 10, fontWeight: '800', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  lockBadge: { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  coverTitle: { color: theme.text, fontSize: 13, fontWeight: '700', marginTop: 6 },
  coverMeta: { color: theme.textMuted, fontSize: 12 },
  listTitle: { color: theme.text, fontSize: 16, fontWeight: '700' },
  listMeta: { color: theme.textMuted, marginTop: 4 },
});

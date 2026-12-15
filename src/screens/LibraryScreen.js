import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STORIES } from '../data/stories';
import { useApp } from '../context/AppContext';
import AppHeader from '../components/AppHeader';
import StoryCover from '../components/StoryCover';

// Library — exact match with the fixed UI demo: header, "Library" +
// "12 stories", filters All / Free / Unlocked / Mystery / Romance /
// Thriller only (no search box, no Grid/List toggle). Default view is
// month groups (December / November / October 2026); a filter shows a
// flat grid; an empty filter shows "Nothing here yet".
const FILTERS = ['all', 'free', 'unlocked', 'mystery', 'romance', 'thriller'];

function filterLabel(f, t) {
  if (f === 'all') return t('all');
  if (f === 'free') return t('free');
  if (f === 'unlocked') return t('unlocked');
  return t('g_' + f);
}

export default function LibraryScreen({ navigation }) {
  const { t, unlocks, theme } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [filter, setFilter] = useState('all');

  const isUnlocked = (id) => {
    const u = unlocks[id];
    return !!u && (u.forever || (u.until && u.until > Date.now()));
  };

  const filtered = useMemo(() => {
    if (filter === 'all') return STORIES;
    if (filter === 'free') return STORIES.filter((s) => s.free);
    if (filter === 'unlocked') return STORIES.filter((s) => isUnlocked(s.id));
    return STORIES.filter((s) => s.g === filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, unlocks]);

  const months = [12, 11, 10];

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}
    >
      <AppHeader navigation={navigation} />
      <View style={[styles.sechead, { marginTop: 20 }]}>
        <Text style={styles.title}>{t('library')}</Text>
        <Text style={styles.count}>{STORIES.length} {t('stories')}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            activeOpacity={0.85}
            onPress={() => setFilter(f)}
            style={[styles.chip, filter === f && styles.chipActive]}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{filterLabel(f, t)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filter === 'all' ? (
        months.map((m) => {
          const items = STORIES.filter((s) => s.month === m);
          if (!items.length) return null;
          return (
            <View key={m}>
              <Text style={styles.month}>{t('month' + m)} 2026</Text>
              <View style={styles.grid}>
                {items.map((s) => (
                  <StoryCover
                    key={s.id}
                    story={s}
                    onPress={() => navigation.navigate('StoryDetail', { story: s })}
                    style={styles.cover}
                  />
                ))}
              </View>
            </View>
          );
        })
      ) : filtered.length === 0 ? (
        <Text style={styles.empty}>{t('nothingHere')}</Text>
      ) : (
        <View style={[styles.grid, { marginTop: 16 }]}>
          {filtered.map((s) => (
            <StoryCover
              key={s.id}
              story={s}
              onPress={() => navigation.navigate('StoryDetail', { story: s })}
              style={styles.cover}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  sechead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700', color: theme.text },
  count: { fontSize: 13, color: theme.textMuted, fontWeight: '600' },
  chips: { flexDirection: 'row' },
  chip: {
    borderWidth: 1,
    borderColor: theme.rim,
    backgroundColor: theme.glass,
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 9,
    marginRight: 8,
    minHeight: 38,
  },
  chipActive: { backgroundColor: '#EEF6F0', borderColor: '#EEF6F0' },
  chipText: { color: theme.text, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#123D27' },
  month: {
    fontSize: 12.5,
    fontWeight: '700',
    color: theme.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 11,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cover: { width: '31%', marginBottom: 12 },
  empty: { color: theme.textMuted, fontWeight: '600', fontSize: 13.5, marginTop: 20, textAlign: 'center' },
});

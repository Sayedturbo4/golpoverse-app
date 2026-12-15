import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { STORIES, storyById } from '../data/stories';
import AppHeader from '../components/AppHeader';
import StoryCover from '../components/StoryCover';
import { SearchIcon } from '../components/Icon';
import { SERIF } from '../utils/fonts';

// Home — exact match with the fixed UI demo:
// header → search (inline filter) → 3-slide banner → Continue Reading
// (story 1, Chapter 7/24 · 62%) → Browse by mood chips → Trending this
// week (top 5 by rating) → New this month (first 6). NO Featured, NO
// Premium banner. Banner auto-slides 4.2s, pauses 6s after touch.
const MOODS = ['all', 'mystery', 'romance', 'thriller', 'fantasy', 'horror', 'drama'];
const BANNERS = [
  { storyId: 1, tagKey: 'tagNew' },
  { storyId: 3, tagKey: 'tagTrend' },
  { storyId: 2, tagKey: 'tagPick' },
];
const BANNER_W = Dimensions.get('window').width - 36;

function bannerSub(story, t) {
  if (story.id === 1) return `${t('ch1free')} · ${t('g_' + story.g)}`;
  return `${story.ch} ${t('chapters')} · ${t('g_' + story.g)}`;
}

export default function HomeScreen({ navigation }) {
  const { t, theme, settings } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [query, setQuery] = useState('');
  const [mood, setMood] = useState('all');
  const [bannerIdx, setBannerIdx] = useState(0);
  const bannerRef = useRef(null);
  const idxRef = useRef(0);
  const pausedUntil = useRef(0);

  const trending = useMemo(() => [...STORIES].sort((a, b) => b.r - a.r).slice(0, 5), []);
  const newThisMonth = useMemo(() => STORIES.slice(0, 6), []);
  const banners = useMemo(
    () => BANNERS.map((b) => ({ ...b, story: storyById(b.storyId) })).filter((b) => b.story),
    [],
  );

  // Banner auto-advance every 4.2s; a touch pauses it for 6s.
  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      const next = (idxRef.current + 1) % banners.length;
      idxRef.current = next;
      setBannerIdx(next);
      bannerRef.current?.scrollTo({ x: next * BANNER_W, animated: true });
    }, 4200);
    return () => clearInterval(id);
  }, [banners.length]);

  const onBannerScroll = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / BANNER_W);
    if (i !== idxRef.current) {
      idxRef.current = i;
      setBannerIdx(i);
    }
  };

  // The grid under "New this month": search filters it, mood chips
  // filter it, otherwise it shows the first 6 stories.
  const gridStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return STORIES.filter((s) => (s.t + ' ' + s.a + ' ' + t('g_' + s.g)).toLowerCase().includes(q));
    }
    if (mood === 'all') return newThisMonth;
    const list = STORIES.filter((s) => s.g === mood);
    return list.length ? list : STORIES.slice(0, 3);
  }, [query, mood, newThisMonth, t]);

  const continueStory = STORIES[0];
  const isWhite = settings.appTheme === 'white';

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(172, insets.bottom + 152) }]}
    >
      <AppHeader navigation={navigation} />

      {/* Search — filters the grid below, inline on the page */}
      <View style={styles.search}>
        <SearchIcon size={17} color={theme.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('searchPh')}
          placeholderTextColor={theme.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
      </View>

      {/* Banner carousel — tap a banner to open its story */}
      <View style={styles.bannerWrap}>
        <ScrollView
          ref={bannerRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onBannerScroll}
          onScrollBeginDrag={() => { pausedUntil.current = Date.now() + 6000; }}
          style={styles.bannerScroll}
        >
          {banners.map((b) => (
            <TouchableOpacity
              key={b.storyId}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('StoryDetail', { story: b.story })}
              style={[styles.banner, { width: BANNER_W, backgroundColor: b.story.c1 }]}
            >
              <View style={[styles.bannerBand, { backgroundColor: b.story.c2 }]} />
              <View style={styles.bannerShade} />
              <View style={styles.bannerText}>
                <Text style={styles.bannerTag}>{t(b.tagKey)}</Text>
                <Text style={styles.bannerTitle} numberOfLines={1}>{b.story.t}</Text>
                <Text style={styles.bannerMeta}>{bannerSub(b.story, t)}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {banners.map((b, i) => (
            <TouchableOpacity
              key={b.storyId}
              activeOpacity={0.85}
              onPress={() => { idxRef.current = i; setBannerIdx(i); bannerRef.current?.scrollTo({ x: i * BANNER_W, animated: true }); }}
              style={[styles.dot, i === bannerIdx ? styles.dotActive : styles.dotIdle]}
            />
          ))}
        </View>
      </View>

      {/* Continue Reading — story 1, Chapter 7/24 · 62% */}
      <View style={styles.sechead}><Text style={styles.secTitle}>{t('continueReading')}</Text></View>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigation.navigate('StoryDetail', { story: continueStory })}
        style={styles.cont}
      >
        <StoryCover story={continueStory} small style={styles.contCover} />
        <View style={{ flex: 1 }}>
          <Text style={styles.contTitle}>{continueStory.t}</Text>
          <Text style={styles.contMeta}>{t('chapter')} 7 / 24 · 62% {t('readWord')}</Text>
          <View style={styles.bar}><View style={[styles.barFill, { width: '62%' }]} /></View>
        </View>
        <Text style={styles.contPlay}>▶</Text>
      </TouchableOpacity>

      {/* Browse by mood */}
      <View style={styles.sechead}><Text style={styles.secTitle}>{t('browseMood')}</Text></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {MOODS.map((m) => (
          <TouchableOpacity
            key={m}
            activeOpacity={0.85}
            onPress={() => { setMood(m); setQuery(''); }}
            style={[styles.chip, mood === m && !query && (isWhite ? styles.chipActiveLight : styles.chipActive)]}
          >
            <Text style={[styles.chipText, mood === m && !query && styles.chipTextActive]}>{t('g_' + m)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Trending this week — top 5 by rating, outlined gold numerals */}
      <View style={styles.sechead}>
        <Text style={styles.secTitle}>{t('trending')}</Text>
        <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate('Main', { screen: 'Library' })}>
          <Text style={styles.seeAll}>{t('seeAll')}</Text>
        </TouchableOpacity>
      </View>
      {trending.map((s, i) => (
        <TouchableOpacity
          key={s.id}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('StoryDetail', { story: s })}
          style={styles.trend}
        >
          <Text style={styles.rank}>{i + 1}</Text>
          <StoryCover story={s} small style={styles.trendCover} />
          <View style={{ flex: 1 }}>
            <Text style={styles.trendTitle} numberOfLines={1}>{s.t}</Text>
            <Text style={styles.trendMeta}>{s.a} · {t('g_' + s.g)}</Text>
            <Text style={styles.trendMeta}><Text style={styles.stars}>★ {s.r}</Text> · {s.ch} {t('chapters')}</Text>
          </View>
        </TouchableOpacity>
      ))}

      {/* New this month — first 6 (or the search / mood result) */}
      <View style={styles.sechead}>
        <Text style={styles.secTitle}>{t('newMonth')}</Text>
        <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate('Main', { screen: 'Library' })}>
          <Text style={styles.seeAll}>{t('seeAll')}</Text>
        </TouchableOpacity>
      </View>
      {gridStories.length === 0 ? (
        <Text style={styles.empty}>{t('noResults')}</Text>
      ) : (
        <View style={styles.grid}>
          {gridStories.map((s) => (
            <StoryCover
              key={s.id}
              story={s}
              onPress={() => navigation.navigate('StoryDetail', { story: s })}
              style={styles.gridCover}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 172 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    borderRadius: 17,
    paddingHorizontal: 14,
    marginTop: 16,
  },
  searchInput: { flex: 1, color: theme.text, fontSize: 14.5, height: 47 },
  bannerWrap: { marginTop: 16, marginHorizontal: -18 },
  bannerScroll: { paddingLeft: 18 },
  banner: { height: 190, borderRadius: 24, overflow: 'hidden', marginRight: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  bannerBand: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  bannerShade: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(6,26,16,0.38)' },
  bannerText: { position: 'absolute', left: 18, right: 64, bottom: 16 },
  bannerTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,248,230,0.92)',
    color: '#6A4D10',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    textTransform: 'uppercase',
  },
  bannerTitle: { fontFamily: SERIF, fontSize: 21, fontWeight: '600', color: '#FFFFFF', marginTop: 8, lineHeight: 26 },
  bannerMeta: { fontSize: 12.5, color: '#E2EFE4', fontWeight: '500', marginTop: 4 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { height: 7, borderRadius: 4 },
  dotActive: { width: 22, backgroundColor: '#E8C476' },
  dotIdle: { width: 7, backgroundColor: theme.textMuted },
  sechead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 26, marginBottom: 12 },
  secTitle: { fontSize: 17, fontWeight: '700', color: theme.text },
  seeAll: { fontSize: 12.5, color: theme.gold, fontWeight: '600' },
  cont: {
    flexDirection: 'row',
    gap: 13,
    backgroundColor: 'rgba(87,201,138,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(87,201,138,0.28)',
    borderRadius: 22,
    padding: 13,
    alignItems: 'center',
  },
  contCover: { width: 56, flex: 0 },
  contTitle: { fontSize: 15, fontWeight: '600', color: theme.text },
  contMeta: { fontSize: 12, color: theme.textMuted, fontWeight: '500', marginTop: 2 },
  bar: { height: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 99, overflow: 'hidden', marginTop: 8 },
  barFill: { height: 6, backgroundColor: '#57C98A', borderRadius: 99 },
  contPlay: { fontSize: 18, color: '#7FE0AB' },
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
  chipActiveLight: { backgroundColor: '#D9E7D6', borderColor: '#C3D6BF' },
  chipText: { color: theme.text, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#123D27' },
  trend: {
    flexDirection: 'row',
    gap: 13,
    alignItems: 'center',
    padding: 11,
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    borderRadius: 20,
    marginBottom: 10,
  },
  rank: { fontSize: 25, fontWeight: '700', color: '#E8C476', width: 29, textAlign: 'center' },
  trendCover: { width: 52, flex: 0 },
  trendTitle: { fontFamily: SERIF, fontSize: 14.5, fontWeight: '600', color: theme.text },
  trendMeta: { fontSize: 12, color: theme.textMuted, fontWeight: '500', marginTop: 2 },
  stars: { color: theme.gold, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCover: { width: '31%', marginBottom: 12 },
  empty: { color: theme.textMuted, fontWeight: '600', fontSize: 13.5, marginTop: 20, textAlign: 'center' },
});

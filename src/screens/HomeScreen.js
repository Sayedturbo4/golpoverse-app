import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal, Image, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { DEMO_STORIES, LIBRARY_STORIES } from '../data/stories';
import { isUnlocked } from '../utils/format';
import { GlassCard, GlassButton, SectionTitle } from '../components/Glass';
import { BookIcon, Coin, MenuIcon, SunIcon, MoonIcon, SearchIcon, LockIcon } from '../components/Icon';

// Home: hamburger drawer + Peekaboo logo, wallet pill, theme quick-switch,
// avatar. Search pill -> glass sheet with trending + live results.
// Banner carousel (swipeable, auto-slides 4.2s, pauses 6s after touch),
// then demo sections: Continue Reading, Featured, Browse by mood,
// Trending now (ranked 1–5), New this month (6 covers), Premium banner.
// Build #9: theme-aware, lightweight (paging ScrollView, no animation
// library), no Settings/Log out links (they live in the drawer now).
const MOODS = ['Romance', 'Mystery', 'Thriller', 'Fantasy', 'Horror', 'Drama'];
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');
const BANNERS = [
  { storyId: 'city-of-fog', labelKey: 'bannerNew' },
  { storyId: 'moonlight', labelKey: 'bannerTrending' },
  { storyId: 'you-across-the-river', labelKey: 'bannerPick' },
];
const BANNER_W = Dimensions.get('window').width - 36;

export default function HomeScreen({ navigation }) {
  const { user, t, unlocks, theme, settings, openDrawer, toggleTheme } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [query, setQuery] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [bannerIdx, setBannerIdx] = useState(0);
  const bannerRef = useRef(null);
  const idxRef = useRef(0);
  const pausedUntil = useRef(0);
  const trending = ['City of Fog', 'Moonlight', 'Mystery', 'Romance'];
  const results = query.trim().length > 1
    ? DEMO_STORIES.filter((s) => (s.title + s.author + s.genre).toLowerCase().includes(query.toLowerCase()))
    : [];
  const continueStory = DEMO_STORIES[1];
  const trendingNow = [...DEMO_STORIES].sort((a, b) => b.rating - a.rating).slice(0, 5);
  const newThisMonth = LIBRARY_STORIES.filter((s) => s.month === 'December 2026').slice(0, 6);
  const banners = BANNERS.map((b) => ({ ...b, story: DEMO_STORIES.find((s) => s.id === b.storyId) })).filter((b) => b.story);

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

  const isDark = settings.appTheme !== 'light';

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <View style={styles.topBar}>
        <TouchableOpacity activeOpacity={0.85} onPress={openDrawer} hitSlop={8}>
          <MenuIcon size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.logoRow}>
          <Image source={PEEKABOO} style={styles.logoImg} />
          <Text style={styles.logoText}>Golpoverse</Text>
        </View>
        <View style={styles.wallet}>
          <Coin size={18} styleKey={settings.coinStyle} />
          <Text style={styles.coins}>{user?.coins ?? 250}</Text>
          <TouchableOpacity style={styles.buy} activeOpacity={0.85} onPress={() => navigation.navigate('Premium')}>
            <Text style={styles.buyText}>Buy</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity activeOpacity={0.85} onPress={toggleTheme} hitSlop={8}>
          {isDark ? <SunIcon size={22} color={theme.text} /> : <MoonIcon size={22} color={theme.text} />}
        </TouchableOpacity>
        <TouchableOpacity style={styles.avatar} activeOpacity={0.85} onPress={() => navigation.navigate('Profile')}>
          {user?.photo ? (
            <Image source={{ uri: user.photo }} style={styles.avatarImg} />
          ) : (
            <Text style={styles.avatarText}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.hero}>{t('homeHero')}</Text>
      <Text style={styles.sub}>{t('homeSub')}</Text>

      <TouchableOpacity style={styles.searchPill} activeOpacity={0.85} onPress={() => setSheetOpen(true)}>
        <View style={styles.searchLeft}><SearchIcon size={17} color={theme.textMuted} /><Text style={styles.searchText}>{t('homeSearch')}</Text></View>
        <Text style={styles.searchBtn}>{t('homeSearchBtn')}</Text>
      </TouchableOpacity>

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
              style={[styles.banner, { width: BANNER_W, backgroundColor: b.story.color }]}
            >
              <View style={styles.bannerDeco}>
                <BookIcon size={64} color="rgba(255,255,255,0.18)" />
              </View>
              <View style={styles.bannerText}>
                <Text style={styles.bannerLabel}>{t(b.labelKey)}</Text>
                <Text style={styles.bannerTitle} numberOfLines={1}>{b.story.title}</Text>
                <Text style={styles.bannerMeta}>{b.story.author} · ★ {b.story.rating}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {banners.map((b, i) => (
            <View key={b.storyId} style={[styles.dot, i === bannerIdx ? styles.dotActive : styles.dotIdle]} />
          ))}
        </View>
      </View>

      <SectionTitle>{t('homeContinue')}</SectionTitle>
      <GlassCard onPress={() => { navigation.navigate('StoryDetail', { story: continueStory }); }}>
        <Text style={styles.eyebrow}>CONTINUE READING</Text>
        <Text style={styles.storyTitle}>{continueStory.title}</Text>
        <Text style={styles.meta}>Chapter 7 of 24 · 29%</Text>
        <View style={styles.progress}><View style={[styles.progressFill, { width: '29%' }]} /></View>
      </GlassCard>

      <SectionTitle>{t('homeFeatured')}</SectionTitle>
      <GlassCard onPress={() => navigation.navigate('StoryDetail', { story: DEMO_STORIES[0] })}>
        <Text style={styles.eyebrow}>FEATURED THIS WEEK</Text>
        <Text style={styles.storyTitle}>{DEMO_STORIES[0].title}</Text>
        <Text style={styles.meta}>{DEMO_STORIES[0].synopsis}</Text>
        <Text style={styles.meta}>★ {DEMO_STORIES[0].rating} · {DEMO_STORIES[0].reads} reads</Text>
        <GlassButton title={t('homeReadFree')} gold style={{ marginTop: 12 }} onPress={() => navigation.navigate('Reader', { story: DEMO_STORIES[0], chapter: 1 })} />
      </GlassCard>

      <SectionTitle>{t('homeMood')}</SectionTitle>
      <View style={styles.chips}>
        {MOODS.map((m) => (
          <TouchableOpacity key={m} style={styles.chip} activeOpacity={0.85} onPress={() => navigation.navigate('Library', { genre: m })}>
            <Text style={styles.chipText}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <SectionTitle>{t('homeTrending')}</SectionTitle>
      {trendingNow.map((s, i) => (
        <GlassCard key={s.id} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
          <View style={styles.rankRow}>
            <Text style={styles.rank}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.storyTitle}>{s.title}</Text>
              <Text style={styles.meta}>{s.author} · ★ {s.rating} · {s.minutes} min · {s.unlockCoins} Coins · {s.unlockDays} days</Text>
            </View>
          </View>
        </GlassCard>
      ))}

      <SectionTitle>{t('homeNew')}</SectionTitle>
      <View style={styles.newGrid}>
        {newThisMonth.map((s) => (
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
        ))}
      </View>
      <Text style={styles.meta}>{t('homeNewNote')}</Text>

      <GlassCard style={{ marginTop: 22 }}>
        <Text style={styles.storyTitle}>{t('homePremium')}</Text>
        <Text style={styles.meta}>{t('homePremiumSub')}</Text>
        <GlassButton title={t('homeSeePacks')} gold style={{ marginTop: 12 }} onPress={() => navigation.navigate('Premium')} />
      </GlassCard>

      {/* Search sheet — morphs open from the search pill */}
      <Modal visible={sheetOpen} animationType="slide" transparent>
        <View style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <TextInput style={styles.sheetInput} placeholder={t('homeSearch')} placeholderTextColor={theme.textMuted} value={query} onChangeText={setQuery} autoFocus />
            <Text style={styles.eyebrow}>TRENDING SEARCHES</Text>
            <View style={styles.chips}>{trending.map((tr) => (
              <TouchableOpacity key={tr} style={styles.chip} activeOpacity={0.85} onPress={() => setQuery(tr)}><Text style={styles.chipText}>{tr}</Text></TouchableOpacity>
            ))}</View>
            {results.map((s) => (
              <TouchableOpacity key={s.id} style={styles.result} activeOpacity={0.85} onPress={() => { setSheetOpen(false); navigation.navigate('StoryDetail', { story: s }); }}>
                <Text style={styles.resultTitle}>{s.title}</Text>
                <Text style={styles.meta}>{s.author} · {s.genre}</Text>
              </TouchableOpacity>
            ))}
            {query.trim().length > 1 && results.length === 0 ? <Text style={styles.meta}>No stories found for “{query}”.</Text> : null}
            <GlassButton title={t('commonClose')} onPress={() => setSheetOpen(false)} style={{ marginTop: 14 }} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  logoImg: { width: 28, height: 28, borderRadius: 7 },
  logoText: { color: theme.text, fontSize: 18, fontWeight: '900' },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, paddingLeft: 10, paddingVertical: 5, paddingRight: 5 },
  coins: { color: theme.text, fontWeight: '800' },
  buy: { backgroundColor: 'rgba(216,185,104,0.22)', borderWidth: 1, borderColor: 'rgba(216,185,104,0.55)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 },
  buyText: { color: theme.gold, fontWeight: '800' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: theme.glassStrong, borderWidth: 1, borderColor: theme.rim, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImg: { width: 38, height: 38, borderRadius: 19 },
  avatarText: { color: theme.text, fontWeight: '800', fontSize: 17 },
  hero: { color: theme.text, fontSize: 30, fontWeight: '900', lineHeight: 36, marginTop: 20 },
  sub: { color: theme.textMuted, marginTop: 8 },
  searchPill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, padding: 14, marginTop: 18 },
  searchLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  searchText: { color: theme.textMuted, fontSize: 15 },
  searchBtn: { color: theme.text, fontWeight: '800', backgroundColor: theme.glassStrong, borderWidth: 1, borderColor: theme.rim, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, overflow: 'hidden' },
  bannerWrap: { marginTop: 18, marginHorizontal: -18 },
  bannerScroll: { paddingLeft: 18 },
  banner: { height: 190, borderRadius: 24, overflow: 'hidden', marginRight: 12 },
  bannerDeco: { position: 'absolute', right: 14, top: 12 },
  bannerText: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  bannerLabel: { color: '#0D2B1A', backgroundColor: 'rgba(216,185,104,0.95)', fontSize: 12, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', alignSelf: 'flex-start' },
  bannerTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', marginTop: 8 },
  bannerMeta: { color: 'rgba(255,255,255,0.85)', marginTop: 3 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { height: 7, borderRadius: 4 },
  dotActive: { width: 22, backgroundColor: '#D8BE7E' },
  dotIdle: { width: 7, backgroundColor: theme.textMuted },
  eyebrow: { color: theme.pale, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  storyTitle: { color: theme.text, fontSize: 20, fontWeight: '800', marginTop: 6 },
  meta: { color: theme.textMuted, marginTop: 6, lineHeight: 19 },
  progress: { height: 6, backgroundColor: theme.glassStrong, borderRadius: 3, marginTop: 12 },
  progressFill: { height: 6, backgroundColor: theme.gold, borderRadius: 3 },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  rank: { color: theme.gold, fontSize: 26, fontWeight: '900', width: 30, textAlign: 'center' },
  newGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cover: { width: '31%', marginBottom: 16 },
  coverArt: { height: 120, borderRadius: 14, borderWidth: 1, borderColor: theme.rim, alignItems: 'center', justifyContent: 'center' },
  freeBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(216,185,104,0.92)', color: '#0D2B1A', fontSize: 10, fontWeight: '800', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  lockBadge: { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  coverTitle: { color: theme.text, fontSize: 13, fontWeight: '700', marginTop: 6 },
  coverMeta: { color: theme.textMuted, fontSize: 12 },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: theme.bgDeep, borderWidth: 1, borderColor: theme.rim, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: '55%' },
  sheetInput: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 16, padding: 13, color: theme.text, fontSize: 16, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  chip: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7 },
  chipText: { color: theme.text },
  result: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.rim },
  resultTitle: { color: theme.text, fontSize: 16, fontWeight: '700' },
});

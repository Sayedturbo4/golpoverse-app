import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { DEMO_STORIES, LIBRARY_STORIES } from '../data/stories';
import { COLORS } from '../utils/theme';
import { isUnlocked } from '../utils/format';
import { GlassCard, GlassButton, SectionTitle } from '../components/Glass';
import { BookIcon, GoldCoin, SettingsIcon, LogoutIcon, SearchIcon, LockIcon } from '../components/Icon';

// Home: logo + wallet pill + avatar, Settings/Log out links, search pill
// that morphs into a glass sheet with trending + live results.
// Demo sections: Browse by mood, Trending now (ranked 1–5), New this
// month (6 covers), Golpoverse Premium banner.
const MOODS = ['Romance', 'Mystery', 'Thriller', 'Fantasy', 'Horror', 'Drama'];

export default function HomeScreen({ navigation }) {
  const { user, logout, t, unlocks } = useApp();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const trending = ['City of Fog', 'Moonlight', 'Mystery', 'Romance'];
  const results = query.trim().length > 1
    ? DEMO_STORIES.filter((s) => (s.title + s.author + s.genre).toLowerCase().includes(query.toLowerCase()))
    : [];
  const continueStory = DEMO_STORIES[1];
  const trendingNow = [...DEMO_STORIES].sort((a, b) => b.rating - a.rating).slice(0, 5);
  const newThisMonth = LIBRARY_STORIES.filter((s) => s.month === 'December 2026').slice(0, 6);

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <View style={styles.topBar}>
        <View style={styles.logoRow}><BookIcon size={23} color="#FFFFFF" /><Text style={styles.logoText}>Golpoverse</Text></View>
        <View style={styles.wallet}>
          <GoldCoin size={18} />
          <Text style={styles.coins}>{user?.coins ?? 250}</Text>
          <TouchableOpacity style={styles.buy} onPress={() => navigation.navigate('Premium')}>
            <Text style={styles.buyText}>Buy</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.avatarText}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hero}>{t('homeHero')}</Text>
      <Text style={styles.sub}>{t('homeSub')}</Text>
      <View style={styles.links}>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}><View style={styles.linkRow}><SettingsIcon size={16} color={COLORS.pale} /><Text style={styles.link}>{t('homeSettings')}</Text></View></TouchableOpacity>
        <TouchableOpacity onPress={logout}><View style={styles.linkRow}><LogoutIcon size={16} color={COLORS.pale} /><Text style={styles.link}>{t('homeLogout')}</Text></View></TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.searchPill} activeOpacity={0.85} onPress={() => setSheetOpen(true)}>
        <View style={styles.searchLeft}><SearchIcon size={17} color={COLORS.textMuted} /><Text style={styles.searchText}>{t('homeSearch')}</Text></View>
        <Text style={styles.searchBtn}>{t('homeSearchBtn')}</Text>
      </TouchableOpacity>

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
          <TouchableOpacity key={m} style={styles.chip} onPress={() => navigation.navigate('Library', { genre: m })}>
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
          <TouchableOpacity key={s.id} style={styles.cover} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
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
            <TextInput style={styles.sheetInput} placeholder={t('homeSearch')} placeholderTextColor={COLORS.textMuted} value={query} onChangeText={setQuery} autoFocus />
            <Text style={styles.eyebrow}>TRENDING SEARCHES</Text>
            <View style={styles.chips}>{trending.map((tr) => (
              <TouchableOpacity key={tr} style={styles.chip} onPress={() => setQuery(tr)}><Text style={styles.chipText}>{tr}</Text></TouchableOpacity>
            ))}</View>
            {results.map((s) => (
              <TouchableOpacity key={s.id} style={styles.result} onPress={() => { setSheetOpen(false); navigation.navigate('StoryDetail', { story: s }); }}>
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

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  logoText: { color: COLORS.text, fontSize: 18, fontWeight: '900' },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, paddingLeft: 12, paddingVertical: 5, paddingRight: 5 },
  coins: { color: COLORS.text, fontWeight: '800' },
  buy: { backgroundColor: 'rgba(216,185,104,0.22)', borderWidth: 1, borderColor: 'rgba(216,185,104,0.55)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  buyText: { color: COLORS.gold, fontWeight: '800' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.glassStrong, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.text, fontWeight: '800', fontSize: 17 },
  hero: { color: COLORS.text, fontSize: 30, fontWeight: '900', lineHeight: 36, marginTop: 20 },
  sub: { color: COLORS.textMuted, marginTop: 8 },
  links: { flexDirection: 'row', gap: 20, marginTop: 12 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  link: { color: COLORS.pale, fontWeight: '700' },
  searchPill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, padding: 14, marginTop: 18 },
  searchLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  searchText: { color: COLORS.textMuted, fontSize: 15 },
  searchBtn: { color: COLORS.text, fontWeight: '800', backgroundColor: COLORS.glassStrong, borderWidth: 1, borderColor: COLORS.rim, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, overflow: 'hidden' },
  eyebrow: { color: COLORS.pale, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  storyTitle: { color: COLORS.text, fontSize: 20, fontWeight: '800', marginTop: 6 },
  meta: { color: COLORS.textMuted, marginTop: 6, lineHeight: 19 },
  progress: { height: 6, backgroundColor: COLORS.glassStrong, borderRadius: 3, marginTop: 12 },
  progressFill: { height: 6, backgroundColor: COLORS.gold, borderRadius: 3 },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  rank: { color: COLORS.gold, fontSize: 26, fontWeight: '900', width: 30, textAlign: 'center' },
  newGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cover: { width: '31%', marginBottom: 16 },
  coverArt: { height: 120, borderRadius: 14, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center' },
  freeBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(216,185,104,0.92)', color: '#0D2B1A', fontSize: 10, fontWeight: '800', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  lockBadge: { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  coverTitle: { color: COLORS.text, fontSize: 13, fontWeight: '700', marginTop: 6 },
  coverMeta: { color: COLORS.textMuted, fontSize: 12 },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: COLORS.bgDeep, borderWidth: 1, borderColor: COLORS.rim, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: '55%' },
  sheetInput: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 13, color: COLORS.text, fontSize: 16, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  chip: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7 },
  chipText: { color: COLORS.text },
  result: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.rim },
  resultTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
});

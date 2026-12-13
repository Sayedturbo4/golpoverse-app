import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { useApp } from '../context/AppContext';
import { DEMO_STORIES } from '../data/stories';
import { COLORS } from '../utils/theme';
import { GlassCard, GlassButton, SectionTitle } from '../components/Glass';

// Home: logo + wallet pill + avatar, Settings/Log out links, search pill
// that morphs into a glass sheet with trending + live results.
export default function HomeScreen({ navigation }) {
  const { user, logout, setChaptersRead } = useApp();
  const [query, setQuery] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const trending = ['City of Fog', 'Moonlight', 'Mystery', 'Romance'];
  const results = query.trim().length > 1
    ? DEMO_STORIES.filter((s) => (s.title + s.author + s.genre).toLowerCase().includes(query.toLowerCase()))
    : [];
  const continueStory = DEMO_STORIES[1];

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <View style={styles.logoRow}><Text style={styles.logoIcon}>📖</Text><Text style={styles.logoText}>Golpoverse</Text></View>
        <View style={styles.wallet}>
          <Text style={styles.coins}>◉ {user?.coins ?? 250}</Text>
          <TouchableOpacity style={styles.buy} onPress={() => navigation.navigate('Premium')}>
            <Text style={styles.buyText}>Buy</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.avatarText}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hero}>Which story will{'\n'}you get lost in today?</Text>
      <Text style={styles.sub}>27 stories waiting for you · Chapter 1 always free</Text>
      <View style={styles.links}>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}><Text style={styles.link}>⚙ Settings</Text></TouchableOpacity>
        <TouchableOpacity onPress={logout}><Text style={styles.link}>↩ Log out</Text></TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.searchPill} activeOpacity={0.85} onPress={() => setSheetOpen(true)}>
        <Text style={styles.searchText}>🔍  Search stories, authors…</Text>
        <Text style={styles.searchBtn}>Search</Text>
      </TouchableOpacity>

      <SectionTitle>Continue Reading</SectionTitle>
      <GlassCard onPress={() => { navigation.navigate('StoryDetail', { story: continueStory }); }}>
        <Text style={styles.eyebrow}>CONTINUE READING</Text>
        <Text style={styles.storyTitle}>{continueStory.title}</Text>
        <Text style={styles.meta}>Chapter 7 of 24 · 29%</Text>
        <View style={styles.progress}><View style={[styles.progressFill, { width: '29%' }]} /></View>
      </GlassCard>

      <SectionTitle>Featured this week</SectionTitle>
      <GlassCard onPress={() => navigation.navigate('StoryDetail', { story: DEMO_STORIES[0] })}>
        <Text style={styles.eyebrow}>FEATURED THIS WEEK</Text>
        <Text style={styles.storyTitle}>{DEMO_STORIES[0].title}</Text>
        <Text style={styles.meta}>{DEMO_STORIES[0].synopsis}</Text>
        <Text style={styles.meta}>★ {DEMO_STORIES[0].rating} · {DEMO_STORIES[0].reads} reads</Text>
        <GlassButton title="Read Chapter 1 Free" gold style={{ marginTop: 12 }} onPress={() => navigation.navigate('Reader', { story: DEMO_STORIES[0], chapter: 1 })} />
      </GlassCard>

      <SectionTitle>Trending</SectionTitle>
      {DEMO_STORIES.slice(2).map((s) => (
        <GlassCard key={s.id} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
          <Text style={styles.storyTitle}>{s.title}</Text>
          <Text style={styles.meta}>{s.author} · ★ {s.rating} · {s.minutes} min · {s.unlockCoins} Coins · {s.unlockDays} days</Text>
        </GlassCard>
      ))}

      <SectionTitle>New this month</SectionTitle>
      <Text style={styles.meta}>Fresh stories arrive every week. Turn on notifications in Settings.</Text>

      {/* Search sheet — morphs open from the search pill */}
      <Modal visible={sheetOpen} animationType="slide" transparent>
        <View style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <TextInput style={styles.sheetInput} placeholder="Search stories, authors…" placeholderTextColor={COLORS.textMuted} value={query} onChangeText={setQuery} autoFocus />
            <Text style={styles.eyebrow}>TRENDING SEARCHES</Text>
            <View style={styles.chips}>{trending.map((t) => (
              <TouchableOpacity key={t} style={styles.chip} onPress={() => setQuery(t)}><Text style={styles.chipText}>{t}</Text></TouchableOpacity>
            ))}</View>
            {results.map((s) => (
              <TouchableOpacity key={s.id} style={styles.result} onPress={() => { setSheetOpen(false); navigation.navigate('StoryDetail', { story: s }); }}>
                <Text style={styles.resultTitle}>{s.title}</Text>
                <Text style={styles.meta}>{s.author} · {s.genre}</Text>
              </TouchableOpacity>
            ))}
            {query.trim().length > 1 && results.length === 0 ? <Text style={styles.meta}>No stories found for “{query}”.</Text> : null}
            <GlassButton title="Close" onPress={() => setSheetOpen(false)} style={{ marginTop: 14 }} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 120 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  logoIcon: { fontSize: 22 },
  logoText: { color: COLORS.text, fontSize: 18, fontWeight: '900' },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, paddingLeft: 12, paddingVertical: 5, paddingRight: 5 },
  coins: { color: COLORS.text, fontWeight: '800' },
  buy: { backgroundColor: 'rgba(217,179,106,0.22)', borderWidth: 1, borderColor: 'rgba(217,179,106,0.55)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  buyText: { color: COLORS.gold, fontWeight: '800' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.glassStrong, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.text, fontWeight: '800', fontSize: 17 },
  hero: { color: COLORS.text, fontSize: 30, fontWeight: '900', lineHeight: 36, marginTop: 20 },
  sub: { color: COLORS.textMuted, marginTop: 8 },
  links: { flexDirection: 'row', gap: 20, marginTop: 12 },
  link: { color: COLORS.pale, fontWeight: '700' },
  searchPill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, padding: 14, marginTop: 18 },
  searchText: { color: COLORS.textMuted, fontSize: 15 },
  searchBtn: { color: COLORS.text, fontWeight: '800', backgroundColor: COLORS.glassStrong, borderWidth: 1, borderColor: COLORS.rim, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, overflow: 'hidden' },
  eyebrow: { color: COLORS.pale, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  storyTitle: { color: COLORS.text, fontSize: 20, fontWeight: '800', marginTop: 6 },
  meta: { color: COLORS.textMuted, marginTop: 6, lineHeight: 19 },
  progress: { height: 6, backgroundColor: COLORS.glassStrong, borderRadius: 3, marginTop: 12 },
  progressFill: { height: 6, backgroundColor: COLORS.gold, borderRadius: 3 },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: COLORS.bgDeep, borderWidth: 1, borderColor: COLORS.rim, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, minHeight: '55%' },
  sheetInput: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 13, color: COLORS.text, fontSize: 16, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  chip: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7 },
  chipText: { color: COLORS.text },
  result: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.rim },
  resultTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
});

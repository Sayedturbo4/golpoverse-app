import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { GlassCard, GlassButton } from '../components/Glass';
import { BookIcon, LockIcon } from '../components/Icon';
import { isUnlocked, daysLeftText } from '../utils/format';
import { unlockBookWithCoins, buyBookForever } from '../utils/billing';

// Story detail: Chapter 1 free, chapters list, coin unlock (50 Coins •
// 7 days, per-book unlockCoins) or $2.99 forever.
// Build #9: theme-aware (was hard-coded dark); unlocks write a Coin
// History record via context (buy-forever does not — demo rule).
export default function StoryDetailScreen({ route, navigation }) {
  const { story } = route.params;
  const { unlocks, unlockWithCoins, buyForever, addToLibrary, spendCoins, t, theme, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const unlocked = isUnlocked(unlocks, story.id);
  const [msg, setMsg] = useState('');

  const doUnlockCoins = async () => {
    const r = await unlockBookWithCoins(story);
    if (unlockWithCoins(story)) setMsg(`Unlocked for ${r.days} days with ${r.coins} Coins.`);
    else setMsg('Not enough Coins — buy a coin pack in Premium.');
  };

  const doBuyForever = async () => {
    await buyBookForever(story);
    buyForever(story);
    setMsg('Purchased forever — no more payments for this book.');
  };

  const readChapter = (n) => {
    if (n === 1 || unlocked) navigation.navigate('Reader', { story, chapter: n });
    else Alert.alert('Locked', 'Chapter 1 is free. Unlock this book with Coins (7 days) or buy it forever ($2.99).');
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.goBack()}><Text style={styles.back}>‹ {t('commonBack')}</Text></TouchableOpacity>
      <View style={[styles.cover, { backgroundColor: story.color }]}>
        <BookIcon size={48} color="rgba(255,255,255,0.92)" />
        {unlocked
          ? <Text style={styles.freeBadge}>FREE</Text>
          : <View style={styles.lockBadge}><LockIcon size={15} color="#FFFFFF" /></View>}
      </View>
      <Text style={styles.title}>{story.title}</Text>
      <Text style={styles.meta}>{story.author} · ★ {story.rating} · {story.reads} readers · {story.minutes} min · {story.genre}</Text>
      <Text style={styles.synopsis}>{story.synopsis}</Text>
      <View style={styles.stats}>
        <Text style={styles.stat}>{story.chapters} Chapters</Text>
        <Text style={styles.stat}>{story.minutes} min</Text>
        <Text style={styles.stat}>English</Text>
        <Text style={styles.stat}>13+</Text>
      </View>
      {unlocked ? (
        <Text style={styles.unlocked}>✓ Unlocked {unlocks[story.id]?.forever ? 'forever' : `· ${daysLeftText(unlocks[story.id]?.until)}`}</Text>
      ) : (
        <GlassCard>
          <Text style={styles.pill}>{story.unlockCoins} Coins · {story.unlockDays} days</Text>
          <GlassButton title={`Unlock with ${story.unlockCoins} Coins`} gold style={{ marginTop: 10 }} onPress={doUnlockCoins} />
          <GlassButton title={`Buy forever — $${story.priceUsd}`} style={{ marginTop: 10 }} onPress={doBuyForever} />
          <Text style={styles.note}>Chapter 1 is always free. Coins unlock for a limited time; dollars buy forever.</Text>
        </GlassCard>
      )}
      {msg ? <Text style={styles.msg}>{msg}</Text> : null}
      <GlassButton title="+ Add to Library" style={{ marginTop: 14 }} onPress={() => { addToLibrary(story.id); setMsg('Added to your Library.'); }} />
      <Text style={styles.chapterHead}>Chapters</Text>
      {Array.from({ length: story.chapters }, (_, i) => i + 1).map((n) => (
        <TouchableOpacity key={n} activeOpacity={0.85} style={styles.chRow} onPress={() => readChapter(n)}>
          <Text style={styles.chText}>Chapter {n}{n === 1 ? ' · Free' : ''}</Text>
          {n === 1 || unlocked
            ? <Text style={styles.chLock}>›</Text>
            : <View style={styles.chLockRow}><LockIcon size={13} color={theme.textMuted} /><Text style={styles.chLock}>{story.unlockCoins} Coins</Text></View>}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  back: { color: theme.pale, fontSize: 16, fontWeight: '700' },
  cover: { height: 190, borderRadius: 20, borderWidth: 1, borderColor: theme.rim, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  freeBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(216,185,104,0.92)', color: '#0D2B1A', fontSize: 11, fontWeight: '800', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  lockBadge: { position: 'absolute', top: 12, right: 12, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  title: { color: theme.text, fontSize: 26, fontWeight: '900', marginTop: 14 },
  meta: { color: theme.textMuted, marginTop: 6, lineHeight: 20 },
  synopsis: { color: theme.text, marginTop: 12, lineHeight: 22 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  stat: { color: theme.text, backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
  pill: { color: theme.gold, fontWeight: '800', fontSize: 16 },
  note: { color: theme.textMuted, marginTop: 10, lineHeight: 19 },
  unlocked: { color: theme.success, fontWeight: '800', marginTop: 12 },
  msg: { color: theme.gold, marginTop: 10 },
  chapterHead: { color: theme.text, fontSize: 19, fontWeight: '800', marginTop: 22, marginBottom: 8 },
  chRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: theme.rim },
  chText: { color: theme.text, fontWeight: '700' },
  chLockRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  chLock: { color: theme.textMuted },
});

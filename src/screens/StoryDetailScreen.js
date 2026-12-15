import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { PrimaryButton } from '../components/Glass';
import StoryCover from '../components/StoryCover';
import { ChevronRightIcon } from '../components/Icon';
import { isUnlocked } from '../utils/format';
import { chapterTitle, synopsisFor } from '../data/stories';
import { SERIF } from '../utils/fonts';

// Story detail — exact match with the fixed UI demo: back + logo +
// "Story" heading, 116px cover + serif title + "by author" + rating +
// meta chips (genre / Bengali / "G <cost> / 7 days"), the demo synopsis,
// "Read Chapter 1 — Free" CTA, and 5 chapter rows with titles.
// Locked chapter: too few coins → toast + Premium; enough coins →
// deduct + transaction + "Unlocked for 7 days" toast + open Reader.
// NO Alert() anywhere for locks, no buy-forever, no Add to Library.
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');

export default function StoryDetailScreen({ route, navigation }) {
  const { story } = route.params;
  const { user, unlocks, unlockWithCoins, t, theme, settings, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const unlocked = isUnlocked(unlocks, story.id);
  const lang = settings.language;

  const openChapter = (n) => {
    if (n === 1 || unlocked) {
      navigation.navigate('Reader', { story, chapter: n });
      return;
    }
    if ((user?.coins ?? 0) < story.c) {
      showToast(t('notEnough'));
      navigation.navigate('Main', { screen: 'Premium' });
      return;
    }
    unlockWithCoins(story);
    showToast(`${t('unlockedToast')} · −${story.c} ${t('coinsWord')}`);
    navigation.navigate('Reader', { story, chapter: n });
  };

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(172, insets.bottom + 152) }]}
    >
      <View style={styles.backRow}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Main', { screen: 'Home' })}
          style={[styles.backBtn, { backgroundColor: theme.glass, borderColor: theme.rim }]}
        >
          <Text style={[styles.backArrow, { color: theme.text }]}>‹</Text>
        </TouchableOpacity>
        <Image source={PEEKABOO} style={styles.logo} />
        <Text style={styles.backTitle}>{t('story')}</Text>
      </View>

      <View style={styles.hero}>
        <StoryCover story={story} style={styles.cover} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{story.t}</Text>
          <Text style={styles.by}>{t('by')} {story.a}</Text>
          <Text style={styles.rating}><Text style={styles.star}>★ {story.r}</Text> · {story.ch} {t('chapters')}</Text>
          <View style={styles.meta}>
            <Text style={styles.metaChip}>{t('g_' + story.g)}</Text>
            <Text style={styles.metaChip}>{t('bengaliLang')}</Text>
            <Text style={styles.metaChip}>{story.free ? t('ch1free') : `G ${story.c} / 7 ${t('days')}`}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.syn}>{synopsisFor(lang)}</Text>

      <PrimaryButton title={t('readFree')} onPress={() => openChapter(1)} style={{ marginTop: 18, marginBottom: 4 }} />

      <View style={styles.sechead}>
        <Text style={styles.secTitle}>{t('chapters')}</Text>
        <Text style={styles.secRight}>{story.ch} {t('total')}</Text>
      </View>
      {[1, 2, 3, 4, 5].map((n) => {
        const open = n === 1 || unlocked;
        return (
          <TouchableOpacity
            key={n}
            activeOpacity={0.85}
            onPress={() => openChapter(n)}
            style={styles.chRow}
          >
            <View>
              <Text style={styles.chName}>{t('chapter')} {n}</Text>
              <Text style={styles.chTitle}>{chapterTitle(n, lang)}</Text>
            </View>
            <Text style={[styles.chBadge, open ? styles.chBadgeFree : styles.chBadgeCoin]}>
              {n === 1 ? t('freeBadge') : unlocked ? t('unlocked') : `G ${story.c} · 7 ${t('days')}`}
            </Text>
            <ChevronRightIcon size={16} color={theme.textMuted} />
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 172 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  backBtn: {
    width: 41,
    height: 41,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { fontSize: 22, fontWeight: '700', lineHeight: 24 },
  logo: { width: 28, height: 28, borderRadius: 10 },
  backTitle: { fontSize: 20, fontWeight: '700', color: theme.text },
  hero: { flexDirection: 'row', gap: 16, marginTop: 14 },
  cover: { width: 116, flex: 0 },
  title: { fontFamily: SERIF, fontSize: 21, fontWeight: '600', lineHeight: 27, color: theme.text },
  by: { color: theme.textMuted, fontSize: 13, fontWeight: '500', marginTop: 5, lineHeight: 19 },
  rating: { color: theme.textMuted, fontSize: 13, fontWeight: '500', marginTop: 5 },
  star: { color: theme.gold, fontWeight: '700' },
  meta: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 11 },
  metaChip: {
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    fontSize: 11.5,
    fontWeight: '600',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    color: theme.text,
    overflow: 'hidden',
  },
  syn: { color: theme.text, fontSize: 14.5, lineHeight: 26, marginTop: 18 },
  sechead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 26, marginBottom: 12 },
  secTitle: { fontSize: 17, fontWeight: '700', color: theme.text },
  secRight: { fontSize: 12.5, color: theme.textMuted, fontWeight: '600' },
  chRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    borderRadius: 17,
    padding: 14,
    marginBottom: 9,
    minHeight: 58,
  },
  chName: { color: theme.text, fontSize: 14, fontWeight: '600' },
  chTitle: { color: theme.textMuted, fontSize: 11.5, fontWeight: '500', marginTop: 1 },
  chBadge: {
    marginLeft: 'auto',
    fontSize: 11.5,
    fontWeight: '700',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  chBadgeFree: { backgroundColor: 'rgba(87,201,138,0.18)', color: '#7FE0AB' },
  chBadgeCoin: { backgroundColor: 'rgba(147,184,148,0.16)', color: theme.gold },
});

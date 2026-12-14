import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { READER_THEMES, READER_SIZES } from '../utils/theme';
import { SunIcon, MoonIcon, BookIcon } from '../components/Icon';
import { chapterText } from '../data/stories';
import { isUnlocked } from '../utils/format';

// Reader (final demo): real 3-state mode Light / Dark / Old Book with the
// demo's page colours, A−/A+ text size (remembered), Prev chapter
// (disabled on Chapter 1), Next stops at the last chapter, chapter
// title on the page, mode switcher under the page + top sun/moon/book
// icon, app theme switch carries the reading page (unless Old Book).
// The ScrollView stays mounted, so scroll position survives mode/size
// switches. All paragraphs are full contrast in all modes.
// Chapter count is the story's own chapter count (demo stopped at 5
// because demo data has 5 chapters); chapter titles don't exist in the
// old story data, so the page shows the story title + "Chapter N of M".
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');
const MODE_ORDER = ['light', 'dark', 'oldbook'];
const MODE_THEME = { light: 'Light', dark: 'Dark', oldbook: 'Old Book' };
const MODE_TOAST = { light: 'readerModeLight', dark: 'readerModeDark', oldbook: 'readerModeOld' };
const MODE_LABEL = { light: 'readerLight', dark: 'readerDark', oldbook: 'readerOld' };

export default function ReaderScreen({ route, navigation }) {
  const { story, chapter = 1 } = route.params;
  const { settings, setReaderSizeIdx, setChaptersRead, unlocks, readerMode, setReaderMode, t, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const [ch, setCh] = useState(chapter);
  const page = READER_THEMES[MODE_THEME[readerMode] || 'Light'];
  const sizeIdx = settings.readerSizeIdx ?? 1;
  const size = READER_SIZES[sizeIdx] || 16.5;

  const go = (n) => {
    if (n < 1 || n > story.chapters) return;
    // Chapter 1 is free; later chapters need an unlock — the Next button
    // must not walk past the lock.
    if (n > 1 && !isUnlocked(unlocks, story.id)) {
      Alert.alert('Locked', 'Chapter 1 is free. Unlock this book with Coins (7 days) or buy it forever ($2.99).');
      return;
    }
    setCh(n);
    setChaptersRead((c) => c + 1);
  };

  const setMode = (m) => {
    setReaderMode(m);
    showToast(t(MODE_TOAST[m]));
  };
  const cycleMode = () => {
    const next = MODE_ORDER[(MODE_ORDER.indexOf(readerMode) + 1) % MODE_ORDER.length];
    setMode(next);
  };

  const paras = String(chapterText(story, ch) || '').split('\n').filter((p) => p.trim());
  const modeIcon =
    readerMode === 'light' ? <SunIcon size={22} color={page.text} />
    : readerMode === 'dark' ? <MoonIcon size={22} color={page.text} />
    : <BookIcon size={22} color={page.text} />;

  return (
    <View style={[styles.wrap, { backgroundColor: page.bg }]}>
      <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.goBack()}>
          <Text style={[styles.topText, { color: page.text }]}>‹ {t('commonBack')}</Text>
        </TouchableOpacity>
        <Image source={PEEKABOO} style={styles.logo} />
        <Text style={[styles.topTitle, { color: page.text }]} numberOfLines={1}>Chapter {ch}</Text>
        <TouchableOpacity activeOpacity={0.85} onPress={cycleMode} hitSlop={8}>
          {modeIcon}
        </TouchableOpacity>
      </View>
      <View style={styles.progress}>
        <View style={[styles.fill, { width: `${Math.round((ch / story.chapters) * 100)}%` }]} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 24 }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.storyTitle, { color: page.text, fontSize: size + 8 }]}>{story.title}</Text>
        <Text style={[styles.chapterLine, { color: page.muted, fontSize: size - 1 }]}>
          Chapter {ch} of {story.chapters} · {story.author}
        </Text>
        {paras.map((p, i) => (
          <Text key={i} style={[styles.body, { color: page.text, fontSize: size, lineHeight: size * 1.75 }]}>{p}</Text>
        ))}
        <Text style={[styles.body, { color: page.text, fontSize: size, lineHeight: size * 1.75 }]}>
          The story continues in Bengali and English. Full chapter text comes from Firestore (collection "chapters").
        </Text>
      </ScrollView>

      {/* Mode switcher under the page */}
      <View style={styles.modes}>
        {MODE_ORDER.map((m) => (
          <TouchableOpacity
            key={m}
            activeOpacity={0.85}
            onPress={() => setMode(m)}
            style={[styles.modePill, readerMode === m && styles.modePillActive, { borderColor: page.muted }]}
          >
            <Text style={[styles.modeText, { color: page.text }, readerMode === m && styles.modeTextActive]}>{t(MODE_LABEL[m])}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tools: Prev / A− / A+ / Next — toast sits above these */}
      <View style={[styles.tools, { paddingBottom: Math.max(20, insets.bottom + 12) }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => go(ch - 1)}
          disabled={ch <= 1}
          style={[styles.toolBtn, { borderColor: page.muted }, ch <= 1 && styles.toolDisabled]}
        >
          <Text style={[styles.toolText, { color: page.text }]}>{t('prevChapter')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setReaderSizeIdx(sizeIdx - 1)}
          disabled={sizeIdx <= 0}
          style={[styles.toolBtn, styles.toolSize, { borderColor: page.muted }, sizeIdx <= 0 && styles.toolDisabled]}
        >
          <Text style={[styles.toolText, { color: page.text }]}>A−</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setReaderSizeIdx(sizeIdx + 1)}
          disabled={sizeIdx >= READER_SIZES.length - 1}
          style={[styles.toolBtn, styles.toolSize, { borderColor: page.muted }, sizeIdx >= READER_SIZES.length - 1 && styles.toolDisabled]}
        >
          <Text style={[styles.toolText, { color: page.text }]}>A+</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => go(ch + 1)}
          disabled={ch >= story.chapters}
          style={[styles.toolBtn, styles.toolNext, { borderColor: page.muted }, ch >= story.chapters && styles.toolDisabled]}
        >
          <Text style={[styles.toolText, { color: page.text }]}>{t('nextChapter')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10, gap: 10 },
  topText: { fontWeight: '800', fontSize: 15 },
  logo: { width: 26, height: 26, borderRadius: 6 },
  topTitle: { fontWeight: '800', fontSize: 15, flex: 1, textAlign: 'center' },
  progress: { height: 3, backgroundColor: 'rgba(128,128,128,0.3)' },
  fill: { height: 3, backgroundColor: '#D8BE7E' },
  content: { padding: 22 },
  storyTitle: { fontWeight: '900', marginBottom: 6 },
  chapterLine: { fontWeight: '700', marginBottom: 18 },
  body: { marginBottom: 14 },
  modes: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
  modePill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  modePillActive: { backgroundColor: 'rgba(216,185,104,0.3)' },
  modeText: { fontWeight: '700' },
  modeTextActive: { fontWeight: '900' },
  tools: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 4 },
  toolBtn: { flex: 1, borderWidth: 1, borderRadius: 999, paddingVertical: 11, alignItems: 'center' },
  toolSize: { flex: 0.7 },
  toolNext: { backgroundColor: 'rgba(216,185,104,0.18)' },
  toolText: { fontWeight: '800', fontSize: 15 },
  toolDisabled: { opacity: 0.35 },
});

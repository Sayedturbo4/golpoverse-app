import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { READER_THEMES, READER_SIZES } from '../utils/theme';
import { SunIcon, MoonIcon, BookIcon } from '../components/Icon';
import { READER_PARAGRAPHS, chapterTitle } from '../data/stories';
import { SERIF } from '../utils/fonts';
import { isUnlocked } from '../utils/format';

// Reader — exact match with the fixed UI demo:
// top bar: back → detail, Peekaboo logo, "Chapter N" heading, mode-cycle
// icon button. Page: story title, "Chapter N · <chapter title>", the
// same 3 Bengali paragraphs for every chapter. Mode switcher (Light /
// Dark / Old Book with icons; the active pill is filled with that mode's
// page colour). Tools: Prev (disabled on Ch 1), A−, A+, "Next chapter ›".
// Next on a locked chapter → toast + back to detail. Next at chapter 5
// → toast (demo: chapters 1–5 only). "Chapters read" counts only
// first-time opens (markChapterRead), never Prev / re-reads.
// Reader mode and app theme are stored independently.
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');
const MODE_ORDER = ['light', 'dark', 'oldbook'];
const MODE_LABEL = { light: 'readerLight', dark: 'readerDark', oldbook: 'readerOld' };
const MODE_TOAST = { light: 'lightMode', dark: 'darkMode', oldbook: 'oldBook' };

export default function ReaderScreen({ route, navigation }) {
  const { story, chapter = 1 } = route.params;
  const { settings, setReaderSizeIdx, unlocks, readerMode, setReaderMode, t, showToast, markChapterRead, readChapters } = useApp();
  const insets = useSafeAreaInsets();
  const [ch, setCh] = useState(chapter);
  const page = READER_THEMES[readerMode] || READER_THEMES.dark;
  const sizeIdx = settings.readerSizeIdx ?? 1;
  const size = READER_SIZES[sizeIdx] || 16.5;
  const lang = settings.language;

  // Count this chapter read the first time it opens — never on Prev /
  // re-reads (video bug e).
  useEffect(() => {
    if (!readChapters.includes(`${story.id}:${ch}`)) markChapterRead(story.id, ch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ch]);

  const go = (n) => {
    if (n < 1) return;
    if (n > 1 && !isUnlocked(unlocks, story.id)) {
      showToast(t('nextLocked'));
      navigation.navigate('StoryDetail', { story });
      return;
    }
    if (n > 5) { showToast(t('soon')); return; }
    setCh(n);
  };

  const setMode = (m) => {
    if (readerMode === m) return;
    setReaderMode(m);
    showToast(t(MODE_TOAST[m]));
  };
  const cycleMode = () => {
    const next = MODE_ORDER[(MODE_ORDER.indexOf(readerMode) + 1) % MODE_ORDER.length];
    setMode(next);
  };

  const modeIcon =
    readerMode === 'light' ? <SunIcon size={22} color="#E8C476" />
    : readerMode === 'dark' ? <MoonIcon size={22} color="#E8C476" />
    : <BookIcon size={22} color="#E8C476" />;

  const modePillStyle = (m) => {
    if (readerMode !== m) return null;
    const p = READER_THEMES[m];
    return { backgroundColor: p.bg, borderColor: p.muted };
  };
  const modeTextStyle = (m) => {
    if (readerMode !== m) return { color: page.muted };
    return { color: READER_THEMES[m].text };
  };

  return (
    <View style={[styles.wrap, { backgroundColor: page.bg }]}>
      <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('StoryDetail', { story })}
          style={[styles.backBtn, { borderColor: page.muted }]}
        >
          <Text style={[styles.backArrow, { color: page.text }]}>‹</Text>
        </TouchableOpacity>
        <Image source={PEEKABOO} style={styles.logo} />
        <Text style={[styles.topTitle, { color: page.text }]} numberOfLines={1}>
          {t('chapter')} {ch}
        </Text>
        <TouchableOpacity activeOpacity={0.85} onPress={cycleMode} hitSlop={8} style={[styles.backBtn, { borderColor: page.muted }]}>
          {modeIcon}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 24 }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.page, { backgroundColor: page.bg, borderColor: page.muted }]}>
          <Text style={[styles.storyTitle, { color: page.text, fontSize: size + 3.5 }]}>{story.t}</Text>
          <Text style={[styles.chapterLine, { color: page.muted, fontSize: size * 0.84 }]}>
            {t('chapter')} {ch} · {chapterTitle(ch, lang)}
          </Text>
          {READER_PARAGRAPHS.map((p, i) => (
            <Text key={i} style={[styles.body, { color: page.text, fontSize: size, lineHeight: size * 1.9 }]}>{p}</Text>
          ))}
        </View>

        {/* Mode switcher — active pill filled with that mode's page colour */}
        <View style={[styles.modes, { borderColor: page.muted }]}>
          {MODE_ORDER.map((m) => (
            <TouchableOpacity
              key={m}
              activeOpacity={0.85}
              onPress={() => setMode(m)}
              style={[styles.modeBtn, modePillStyle(m)]}
            >
              {m === 'light' ? <SunIcon size={16} color={modeTextStyle(m).color} />
                : m === 'dark' ? <MoonIcon size={16} color={modeTextStyle(m).color} />
                : <BookIcon size={16} color={modeTextStyle(m).color} />}
              <Text style={[styles.modeText, modeTextStyle(m)]}>{t(MODE_LABEL[m])}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tools: Prev / A− / A+ / Next — toast sits above these */}
        <View style={styles.tools}>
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
            style={[styles.toolBtn, styles.toolNext, { borderColor: page.muted }]}
          >
            <Text style={[styles.toolText, { color: page.text }]} numberOfLines={1}>{t('nextChapter')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10, gap: 10 },
  backBtn: {
    width: 41,
    height: 41,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  backArrow: { fontSize: 22, fontWeight: '700', lineHeight: 24 },
  logo: { width: 26, height: 26, borderRadius: 6 },
  topTitle: { fontWeight: '800', fontSize: 15, flex: 1, textAlign: 'center' },
  content: { padding: 16 },
  page: {
    borderRadius: 23,
    padding: 21,
    borderWidth: 1,
  },
  storyTitle: { fontFamily: SERIF, fontWeight: '600', marginBottom: 4 },
  chapterLine: { fontWeight: '600', marginBottom: 13 },
  body: { marginBottom: 14, fontFamily: SERIF },
  modes: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 16,
    padding: 4,
  },
  modeBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modeText: { fontWeight: '700', fontSize: 13 },
  tools: { flexDirection: 'row', gap: 8, marginTop: 10 },
  toolBtn: { flex: 1.25, borderWidth: 1, borderRadius: 15, height: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  toolSize: { flex: 0.55 },
  toolNext: { flex: 1.55 },
  toolText: { fontWeight: '700', fontSize: 13 },
  toolDisabled: { opacity: 0.35 },
});

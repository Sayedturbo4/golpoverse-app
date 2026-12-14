import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { FONT_SIZES, READER_THEMES, COLORS } from '../utils/theme';
import { GlassButton } from '../components/Glass';
import { SettingsIcon } from '../components/Icon';
import { chapterText } from '../data/stories';
import { isUnlocked } from '../utils/format';

// Reader: Light / Dark / Old Book themes REALLY change the page, font size
// really changes, choices persist (AsyncStorage via AppContext) and stay
// in sync with Settings (same settings object).
export default function ReaderScreen({ route, navigation }) {
  const { story, chapter = 1 } = route.params;
  const { settings, updateSettings, setChaptersRead, unlocks } = useApp();
  const insets = useSafeAreaInsets();
  const [ch, setCh] = useState(chapter);
  const [sheet, setSheet] = useState(false);
  const [night, setNight] = useState(false);
  const theme = READER_THEMES[night ? 'Dark' : settings.readingMode];
  const size = FONT_SIZES[settings.fontSize] || 18;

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

  return (
    <View style={[styles.wrap, { backgroundColor: theme.bg }]}>
      <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={[styles.topText, { color: theme.text }]}>‹ Back</Text></TouchableOpacity>
        <Text style={[styles.topTitle, { color: theme.text }]} numberOfLines={1}>{story.title}</Text>
        <TouchableOpacity onPress={() => setSheet(true)} style={styles.topBtn}><SettingsIcon size={16} color={theme.text} /><Text style={[styles.topText, { color: theme.text }]}>Settings</Text></TouchableOpacity>
      </View>
      <View style={styles.progress}><View style={[styles.fill, { width: `${Math.round((ch / story.chapters) * 100)}%` }]} /></View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.chapter, { color: theme.text, fontSize: size + 6 }]}>Chapter {ch}</Text>
        <Text style={[styles.body, { color: theme.text, fontSize: size }]}>{chapterText(story, ch)}</Text>
        <Text style={[styles.body, { color: theme.text, fontSize: size }]}>
          {'\n'}The story continues in Bengali and English. Full chapter text comes from Firestore (collection "chapters").
        </Text>
      </ScrollView>
      <View style={styles.nav}>
        <GlassButton title="‹ Previous" onPress={() => go(ch - 1)} />
        <GlassButton title="Next ›" gold onPress={() => go(ch + 1)} />
      </View>

      <Modal visible={sheet} animationType="slide" transparent>
        <View style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Reading Settings</Text>
            <Text style={styles.label}>Font size</Text>
            <View style={styles.row}>
              {['Small', 'Medium', 'Large'].map((f) => (
                <TouchableOpacity key={f} style={[styles.opt, settings.fontSize === f && styles.optActive]} onPress={() => updateSettings({ fontSize: f })}>
                  <Text style={styles.optText}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Background</Text>
            <View style={styles.row}>
              {['Light', 'Dark', 'Old Book'].map((m) => (
                <TouchableOpacity key={m} style={[styles.opt, settings.readingMode === m && styles.optActive]} onPress={() => { updateSettings({ readingMode: m }); setNight(false); }}>
                  <Text style={styles.optText}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.night} onPress={() => setNight(!night)}>
              <Text style={styles.optText}>Night mode: {night ? 'On' : 'Off'}</Text>
            </TouchableOpacity>
            <GlassButton title="Done" gold onPress={() => setSheet(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 10 },
  topBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  topText: { fontWeight: '800', fontSize: 15 },
  topTitle: { fontWeight: '800', fontSize: 15, flex: 1, textAlign: 'center' },
  progress: { height: 3, backgroundColor: 'rgba(128,128,128,0.3)' },
  fill: { height: 3, backgroundColor: COLORS.gold },
  content: { padding: 22, paddingBottom: 40 },
  chapter: { fontWeight: '900', marginBottom: 14 },
  body: { lineHeight: 30 },
  nav: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, gap: 12 },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: COLORS.bgDeep, borderWidth: 1, borderColor: COLORS.rim, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20 },
  sheetTitle: { color: COLORS.text, fontSize: 19, fontWeight: '800', marginBottom: 12 },
  label: { color: COLORS.text, fontWeight: '700', marginTop: 10, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8 },
  opt: { flex: 1, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  optActive: { backgroundColor: COLORS.pillActive },
  optText: { color: COLORS.text, fontWeight: '700' },
  night: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 12, padding: 12, alignItems: 'center', marginVertical: 12 },
});

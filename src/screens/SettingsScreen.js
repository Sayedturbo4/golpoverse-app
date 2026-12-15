import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { GlassCard } from '../components/Glass';
import { PencilIcon, AwardIcon, ChevronRightIcon, Coin, SunIcon, MoonIcon, LeafIcon, MailIcon, ShieldIcon, BellIcon, SettingsIcon, GlobeIcon } from '../components/Icon';

// Settings — exact match with the fixed UI demo: back + logo + "Settings",
// Edit profile + Badges, Theme (Dark/Light), Coin style (Sage/Pearl/Soft
// gold — the toast appends the style name), Language (English / বাংলা
// only), then Email / Password / 2FA and Notifications / Reading rows
// that toast "Not built in this demo yet". NO email-change, password-
// change or 2FA setup flows, NO font-size / reading-mode controls (they
// live only in the Reader), NO About group, NO log-out button (logout
// lives in the drawer).
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');

const COIN_STYLES = [
  { id: 'sage', nameKey: 'sage', subKey: 'sageSub' },
  { id: 'pearl', nameKey: 'pearl', subKey: 'pearlSub' },
  { id: 'gold', nameKey: 'softGold', subKey: 'softGoldSub' },
];

export default function SettingsScreen({ navigation }) {
  const {
    user, settings, updateSettings, t, theme,
    setAppTheme, setCoinStyle, showToast,
  } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  const pickTheme = (name) => {
    if (settings.appTheme === name) return;
    setAppTheme(name);
    showToast(name === 'white' ? t('themeWhiteSet') : name === 'green' ? t('themeGreenSet') : t('themeDarkSet'));
  };
  const pickCoinStyle = (c) => {
    if (settings.coinStyle === c.id) return;
    setCoinStyle(c.id);
    showToast(`${t('coinSet')} ${t(c.nameKey)}`);
  };
  const pickLang = (lang) => {
    if (settings.language === lang) return;
    updateSettings({ language: lang });
    showToast(t('langSet'));
  };
  const soon = () => showToast(t('soon'));

  const menuRow = (icon, title, sub, onPress, last) => (
    <TouchableOpacity activeOpacity={0.85} style={[styles.menuRow, last && styles.menuRowLast]} onPress={onPress}>
      <View style={[styles.menuIcon, { backgroundColor: theme.glass }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{title}</Text>
        {sub ? <Text style={styles.meta}>{sub}</Text> : null}
      </View>
      <ChevronRightIcon size={20} color={theme.textMuted} />
    </TouchableOpacity>
  );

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
        <Text style={styles.backTitle}>{t('settings')}</Text>
      </View>

      <GlassCard style={{ marginTop: 14 }}>
        {menuRow(<PencilIcon size={20} color={theme.text} />, t('editProfile'), t('editProfileSub'), () => navigation.navigate('EditProfile'))}
        {menuRow(<AwardIcon size={20} color={theme.text} />, t('badges'), t('badgesSettingsSub'), () => navigation.navigate('Badges'), true)}
      </GlassCard>

      {/* Theme */}
      <GlassCard style={{ marginTop: 14, padding: 16 }}>
        <View style={styles.cardHead}>
          <MoonIcon size={20} color={theme.text} />
          <View>
            <Text style={styles.rowLabel}>{t('theme')}</Text>
            <Text style={styles.meta}>{t('themeSub')}</Text>
          </View>
        </View>
        <View style={styles.opts3}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => pickTheme('white')}
            style={[styles.opt, settings.appTheme === 'white' && styles.optActive]}
          >
            <SunIcon size={21} color={theme.text} />
            <Text style={styles.optText}>{t('whiteTheme')}</Text>
            <Text style={styles.optSub}>{settings.appTheme === 'white' ? t('currentLang') : t('whiteThemeSub')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => pickTheme('green')}
            style={[styles.opt, settings.appTheme === 'green' && styles.optActive]}
          >
            <LeafIcon size={21} color={theme.text} />
            <Text style={styles.optText}>{t('greenTheme')}</Text>
            <Text style={styles.optSub}>{settings.appTheme === 'green' ? t('currentLang') : t('greenThemeSub')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => pickTheme('dark')}
            style={[styles.opt, settings.appTheme === 'dark' && styles.optActive]}
          >
            <MoonIcon size={21} color={theme.text} />
            <Text style={styles.optText}>{t('darkTheme')}</Text>
            <Text style={styles.optSub}>{settings.appTheme === 'dark' ? t('currentLang') : t('darkThemeSub')}</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Coin style */}
      <GlassCard style={{ marginTop: 14, padding: 16 }}>
        <View style={styles.cardHead}>
          <Coin size={26} styleKey={settings.coinStyle} />
          <View>
            <Text style={styles.rowLabel}>{t('coinStyle')}</Text>
            <Text style={styles.meta}>{t('coinStyleSub')}</Text>
          </View>
        </View>
        <View style={styles.opts3}>
          {COIN_STYLES.map((c) => (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.85}
              onPress={() => pickCoinStyle(c)}
              style={[styles.opt, settings.coinStyle === c.id && styles.optActive]}
            >
              <Coin size={34} styleKey={c.id} />
              <Text style={styles.optText}>{t(c.nameKey)}</Text>
              <Text style={styles.optSub}>{settings.coinStyle === c.id ? t('currentLang') : t(c.subKey)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </GlassCard>

      {/* Language — English / বাংলা only */}
      <GlassCard style={{ marginTop: 14, padding: 16 }}>
        <View style={styles.cardHead}>
          <GlobeIcon size={20} color={theme.text} />
          <View>
            <Text style={styles.rowLabel}>{t('language')}</Text>
            <Text style={styles.meta}>{t('languageSub')}</Text>
          </View>
        </View>
        <View style={styles.opts}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => pickLang('English')}
            style={[styles.opt, settings.language === 'English' && styles.optActive]}
          >
            <Text style={styles.optText}>{t('english')}</Text>
            <Text style={styles.optSub}>{settings.language === 'English' ? t('currentLang') : 'English UI'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => pickLang('Bengali')}
            style={[styles.opt, settings.language === 'Bengali' && styles.optActive]}
          >
            <Text style={styles.optText}>{t('bengaliName')}</Text>
            <Text style={styles.optSub}>{settings.language === 'Bengali' ? t('currentLang') : 'Bangla UI'}</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      <GlassCard style={{ marginTop: 14 }}>
        {menuRow(<MailIcon size={20} color={theme.text} />, t('email'), t('emailSub'), soon)}
        {menuRow(<ShieldIcon size={20} color={theme.text} />, t('passwordRow'), t('passwordSub'), soon)}
        {menuRow(<ShieldIcon size={20} color={theme.text} />, t('twofa'), t('twofaSub'), soon, true)}
      </GlassCard>

      <GlassCard style={{ marginTop: 14 }}>
        {menuRow(<BellIcon size={20} color={theme.text} />, t('notifications'), t('notifOn'), soon)}
        {menuRow(<SettingsIcon size={20} color={theme.text} />, t('reading'), t('readingSub'), soon, true)}
      </GlassCard>

      <Text style={styles.foot}>{t('version')}</Text>
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 172 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  backBtn: { width: 41, height: 41, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  backArrow: { fontSize: 22, fontWeight: '700', lineHeight: 24 },
  logo: { width: 28, height: 28, borderRadius: 10 },
  backTitle: { fontSize: 20, fontWeight: '700', color: theme.text },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.rim },
  menuRowLast: { borderBottomWidth: 0 },
  menuIcon: { width: 37, height: 37, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { color: theme.text, fontWeight: '700', fontSize: 15 },
  meta: { color: theme.textMuted, marginTop: 3, lineHeight: 18, fontSize: 12.5 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  opts: { flexDirection: 'row', gap: 11, marginTop: 12 },
  opts3: { flexDirection: 'row', gap: 10, marginTop: 12 },
  opt: {
    flex: 1,
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    borderRadius: 18,
    padding: 15,
    alignItems: 'center',
    minHeight: 64,
  },
  optActive: { borderColor: 'rgba(87,201,138,0.85)', backgroundColor: 'rgba(87,201,138,0.14)' },
  optText: { color: theme.text, fontWeight: '700', fontSize: 15, marginTop: 5 },
  optSub: { color: theme.textMuted, fontSize: 11.5, fontWeight: '500', marginTop: 3, textAlign: 'center' },
  foot: { color: theme.textMuted, marginTop: 18, textAlign: 'center', fontSize: 12.5, fontWeight: '500' },
});

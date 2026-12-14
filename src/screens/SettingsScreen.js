import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../utils/theme';
import { GlassCard, GlassButton } from '../components/Glass';
import { QrIcon, PencilIcon, AwardIcon, ChevronRightIcon, Coin, SunIcon, MoonIcon } from '../components/Icon';

// Settings — grouped: Edit profile + Badges (top), Theme, Coin style,
// Account / Security / Reading & notifications / Language / About /
// Session. Email change (6-digit code), password change (current-
// password check + strength meter) and 2FA (QR + setup key + backup
// codes) all WORK in the demo flow; real verification is Firebase
// Auth + TOTP in the production build.
// Build #9: theme-aware; font size maps to the reader's A−/A+ steps
// (Small 0, Medium 1, Large 3); reading mode is the 3-state reader mode.
function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (/[A-Z]/.test(pw)) s += 1;
  if (/[0-9]/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw)) s += 1;
  return s; // 0–4
}

const FONT_MAP = [
  { label: 'Small', idx: 0 },
  { label: 'Medium', idx: 1 },
  { label: 'Large', idx: 3 },
];
const MODE_MAP = [
  { label: 'Light', mode: 'light' },
  { label: 'Dark', mode: 'dark' },
  { label: 'Old Book', mode: 'oldbook' },
];
const COIN_STYLES = [
  { id: 'sage', nameKey: 'sage', subKey: 'sageSub' },
  { id: 'pearl', nameKey: 'pearl', subKey: 'pearlSub' },
  { id: 'gold', nameKey: 'softGold', subKey: 'softGoldSub' },
];

export default function SettingsScreen({ navigation }) {
  const {
    user, settings, updateSettings, updateProfile, logout, t, theme,
    readerMode, setReaderMode, setAppTheme, setCoinStyle, setReaderSizeIdx, showToast,
  } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [newEmail, setNewEmail] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [emailMsg, setEmailMsg] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [twoFASetup, setTwoFASetup] = useState(false);
  const [twoFACode, setTwoFACode] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [twoFAMsg, setTwoFAMsg] = useState('');

  const sendEmailCode = () => {
    if (!newEmail.includes('@')) { setEmailMsg('Enter a valid email address.'); return; }
    setEmailSent(true);
    setEmailMsg(`A 6-digit code was sent to ${newEmail}. (Demo: use 123456.)`);
  };
  const verifyEmail = () => {
    if (emailCode.trim() === '123456') {
      updateProfile({ email: newEmail });
      setEmailMsg(`Email changed to ${newEmail} and verified.`);
      setEmailSent(false);
    } else setEmailMsg('Wrong code — try 123456 in this demo.');
  };

  const changePassword = () => {
    if (currentPw !== 'demo1234') { setPwMsg('Current password is wrong. (Demo password: demo1234)'); return; }
    if (strength(newPw) < 2) { setPwMsg('Choose a stronger password — 8+ characters, a capital letter and a number.'); return; }
    setPwMsg('Password changed just now.');
    setCurrentPw(''); setNewPw('');
  };

  const enable2FA = () => {
    if (twoFACode.trim().length !== 6) { setTwoFAMsg('Enter the 6-digit code from your authenticator app.'); return; }
    updateSettings({ twoFactor: true });
    setBackupCodes(Array.from({ length: 8 }, () => Math.random().toString(36).slice(2, 8).toUpperCase()));
    setTwoFAMsg('Two-factor authentication is ON. Keep your backup codes safe.');
  };

  const pickTheme = (name) => {
    setAppTheme(name);
    showToast(name === 'dark' ? t('themeDarkSet') : t('themeLightSet'));
  };
  const pickCoinStyle = (id) => {
    setCoinStyle(id);
    showToast(t('coinSet'));
  };

  const pwStrength = strength(newPw);
  const strengthLabel = ['Very weak', 'Weak', 'Okay', 'Good', 'Strong'][pwStrength];

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <Text style={styles.title}>{t('setTitle')}</Text>

      {/* Edit profile + Badges (top) */}
      <GlassCard style={{ marginTop: 14 }}>
        <TouchableOpacity activeOpacity={0.85} style={styles.menuRow} onPress={() => navigation.navigate('EditProfile')}>
          <PencilIcon size={20} color={theme.text} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{t('editProfile')}</Text>
            <Text style={styles.meta}>{t('editProfileSub')}</Text>
          </View>
          <ChevronRightIcon size={20} color={theme.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} style={[styles.menuRow, styles.menuRowLast]} onPress={() => navigation.navigate('Badges')}>
          <AwardIcon size={20} color={theme.text} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{t('badges')}</Text>
            <Text style={styles.meta}>{t('badgesSettingsSub')}</Text>
          </View>
          <ChevronRightIcon size={20} color={theme.textMuted} />
        </TouchableOpacity>
      </GlassCard>

      {/* Theme */}
      <Text style={styles.group}>{t('theme')}</Text>
      <GlassCard>
        <TouchableOpacity activeOpacity={0.85} style={styles.optRow} onPress={() => pickTheme('dark')}>
          <MoonIcon size={20} color={theme.text} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{t('darkTheme')}</Text>
            <Text style={styles.meta}>{t('darkThemeSub')}</Text>
          </View>
          {settings.appTheme === 'dark' ? <Text style={styles.tick}>✓</Text> : null}
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} style={[styles.optRow, styles.optRowLast]} onPress={() => pickTheme('light')}>
          <SunIcon size={20} color={theme.text} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{t('lightTheme')}</Text>
            <Text style={styles.meta}>{t('lightThemeSub')}</Text>
          </View>
          {settings.appTheme === 'light' ? <Text style={styles.tick}>✓</Text> : null}
        </TouchableOpacity>
      </GlassCard>

      {/* Coin style */}
      <Text style={styles.group}>{t('coinStyle')}</Text>
      <GlassCard>
        <Text style={[styles.meta, { marginTop: 0, marginBottom: 10 }]}>{t('coinStyleSub')}</Text>
        {COIN_STYLES.map((c) => (
          <TouchableOpacity key={c.id} activeOpacity={0.85} style={styles.optRow} onPress={() => pickCoinStyle(c.id)}>
            <Coin size={26} styleKey={c.id} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t(c.nameKey)}</Text>
              <Text style={styles.meta}>{t(c.subKey)}</Text>
            </View>
            {settings.coinStyle === c.id ? <Text style={styles.tick}>✓</Text> : null}
          </TouchableOpacity>
        ))}
      </GlassCard>

      <Text style={styles.group}>{t('setAccount')}</Text>
      <GlassCard>
        <Text style={styles.rowLabel}>Email · {user?.email}</Text>
        <TextInput style={styles.input} placeholder="New email address" placeholderTextColor={theme.textMuted} value={newEmail} onChangeText={setNewEmail} autoCapitalize="none" />
        {!emailSent
          ? <GlassButton title="Send verification code" onPress={sendEmailCode} style={{ marginTop: 10 }} />
          : (<View>
            <TextInput style={styles.input} placeholder="6-digit code" placeholderTextColor={theme.textMuted} value={emailCode} onChangeText={setEmailCode} keyboardType="number-pad" maxLength={6} />
            <GlassButton title="Verify & change email" gold onPress={verifyEmail} style={{ marginTop: 10 }} />
          </View>)}
        {emailMsg ? <Text style={styles.msg}>{emailMsg}</Text> : null}
        <Text style={[styles.rowLabel, { marginTop: 16 }]}>Username · @{user?.username}</Text>
        <Text style={styles.meta}>Change your username in Edit profile above — it stays in sync here.</Text>
      </GlassCard>

      <Text style={styles.group}>{t('setSecurity')}</Text>
      <GlassCard>
        <Text style={styles.rowLabel}>Change password</Text>
        <TextInput style={styles.input} placeholder="Current password" placeholderTextColor={theme.textMuted} value={currentPw} onChangeText={setCurrentPw} secureTextEntry />
        <TextInput style={styles.input} placeholder="New password" placeholderTextColor={theme.textMuted} value={newPw} onChangeText={setNewPw} secureTextEntry />
        {newPw ? <Text style={styles.meta}>Strength: {strengthLabel} ({pwStrength}/4)</Text> : null}
        <GlassButton title="Change password" onPress={changePassword} style={{ marginTop: 10 }} />
        {pwMsg ? <Text style={styles.msg}>{pwMsg}</Text> : null}

        <View style={styles.divider} />
        <View style={styles.switchRow}>
          <Text style={styles.rowLabel}>Two-factor authentication</Text>
          <Switch value={settings.twoFactor} onValueChange={(v) => { if (v) setTwoFASetup(true); else { updateSettings({ twoFactor: false }); setBackupCodes([]); } }} />
        </View>
        {twoFASetup && !settings.twoFactor ? (
          <View>
            <Text style={styles.meta}>Scan this QR in your authenticator app (Google Authenticator / Authy). Demo QR placeholder — setup key below also works.</Text>
            <View style={styles.qr}><QrIcon size={64} color="#FFFFFF" /><Text style={styles.meta}>QR code</Text></View>
            <Text style={styles.meta}>Setup key: GOLP-OVER-SE12-34</Text>
            <TextInput style={styles.input} placeholder="6-digit code from app" placeholderTextColor={theme.textMuted} value={twoFACode} onChangeText={setTwoFACode} keyboardType="number-pad" maxLength={6} />
            <GlassButton title="Turn on 2FA" gold onPress={enable2FA} style={{ marginTop: 10 }} />
          </View>
        ) : null}
        {twoFAMsg ? <Text style={styles.msg}>{twoFAMsg}</Text> : null}
        {backupCodes.length ? (
          <View><Text style={[styles.rowLabel, { marginTop: 10 }]}>Backup codes (save these)</Text>
          {backupCodes.map((c) => <Text key={c} style={styles.meta}>• {c}</Text>)}</View>
        ) : null}
      </GlassCard>

      <Text style={styles.group}>{t('setReading')}</Text>
      <GlassCard>
        <Text style={styles.rowLabel}>Default font size</Text>
        <View style={styles.opts}>{FONT_MAP.map((f) => (
          <TouchableOpacity
            key={f.label}
            activeOpacity={0.85}
            style={[styles.opt, settings.readerSizeIdx === f.idx && styles.optActive]}
            onPress={() => { setReaderSizeIdx(f.idx); updateSettings({ fontSize: f.label }); }}
          >
            <Text style={styles.optText}>{f.label}</Text>
          </TouchableOpacity>
        ))}</View>
        <Text style={[styles.rowLabel, { marginTop: 14 }]}>Default reading mode</Text>
        <View style={styles.opts}>{MODE_MAP.map((m) => (
          <TouchableOpacity
            key={m.label}
            activeOpacity={0.85}
            style={[styles.opt, readerMode === m.mode && styles.optActive]}
            onPress={() => { setReaderMode(m.mode); updateSettings({ readingMode: m.label }); }}
          >
            <Text style={styles.optText}>{m.label}</Text>
          </TouchableOpacity>
        ))}</View>
        <View style={styles.switchRow}><Text style={styles.rowLabel}>Notifications</Text><Switch value={settings.notifications} onValueChange={(v) => updateSettings({ notifications: v })} /></View>
        <View style={styles.switchRow}><Text style={styles.rowLabel}>Download over Wi-Fi only</Text><Switch value={settings.wifiOnly} onValueChange={(v) => updateSettings({ wifiOnly: v })} /></View>
      </GlassCard>

      <Text style={styles.group}>{t('setLanguage')}</Text>
      <GlassCard>
        {LANGUAGES.map((l) => (
          <TouchableOpacity key={l} activeOpacity={0.85} style={styles.langRow} onPress={() => updateSettings({ language: l })}>
            <Text style={styles.rowLabel}>{l}</Text>
            {settings.language === l ? <Text style={styles.tick}>✓</Text> : null}
          </TouchableOpacity>
        ))}
        <Text style={styles.meta}>Interface language. Story content stays Bengali + English.</Text>
      </GlassCard>

      <Text style={styles.group}>{t('setAbout')}</Text>
      <GlassCard>
        <Text style={styles.rowLabel}>Golpoverse · Version 1.0.0</Text>
        <Text style={styles.meta}>Privacy Policy · Terms of Service</Text>
        <TouchableOpacity activeOpacity={0.85} onPress={() => Alert.alert('Developer', 'Admin Panel is a separate website (Firebase free hosting, e.g. admin.golpoverse.com).')}><Text style={[styles.meta, { color: theme.pale }]}>Open the developer website →</Text></TouchableOpacity>
      </GlassCard>

      <Text style={styles.group}>{t('setSession')}</Text>
      <GlassButton title="Log out" onPress={() => Alert.alert('Log out?', 'You will need to log in again.', [{ text: 'Cancel' }, { text: 'Log out', onPress: logout }])} />
      <Text style={styles.foot}>Golpoverse 1.0.0 · Sample data</Text>
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  title: { color: theme.text, fontSize: 28, fontWeight: '900' },
  group: { color: theme.pale, fontSize: 13, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 22, marginBottom: 8 },
  rowLabel: { color: theme.text, fontWeight: '700', fontSize: 15 },
  meta: { color: theme.textMuted, marginTop: 6, lineHeight: 19 },
  msg: { color: theme.gold, marginTop: 10, lineHeight: 19 },
  input: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 16, padding: 13, color: theme.text, marginTop: 10 },
  divider: { height: 1, backgroundColor: theme.rim, marginVertical: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  opts: { flexDirection: 'row', gap: 8, marginTop: 8 },
  opt: { flex: 1, backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  optActive: { backgroundColor: theme.pillActive },
  optText: { color: theme.text, fontWeight: '700' },
  qr: { alignItems: 'center', backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 16, padding: 18, marginTop: 10 },
  langRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: theme.rim },
  tick: { color: theme.success, fontWeight: '800' },
  foot: { color: theme.textMuted, marginTop: 18, textAlign: 'center', fontSize: 12 },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.rim },
  menuRowLast: { borderBottomWidth: 0 },
  optRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.rim },
  optRowLast: { borderBottomWidth: 0 },
});

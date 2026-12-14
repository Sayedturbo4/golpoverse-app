import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { LANGUAGES, COLORS } from '../utils/theme';
import { GlassCard, GlassButton } from '../components/Glass';
import { QrIcon } from '../components/Icon';

// Settings — grouped Account / Security / Reading & notifications /
// Language / About / Session. Email change (6-digit code), password
// change (current-password check + strength meter) and 2FA (QR + setup
// key + backup codes) all WORK in the demo flow; real verification is
// Firebase Auth + TOTP in the production build.
function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (/[A-Z]/.test(pw)) s += 1;
  if (/[0-9]/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw)) s += 1;
  return s; // 0–4
}

export default function SettingsScreen() {
  const { user, settings, updateSettings, updateProfile, logout, t } = useApp();
  const insets = useSafeAreaInsets();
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

  const pwStrength = strength(newPw);
  const strengthLabel = ['Very weak', 'Weak', 'Okay', 'Good', 'Strong'][pwStrength];

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <Text style={styles.title}>{t('setTitle')}</Text>

      <Text style={styles.group}>{t('setAccount')}</Text>
      <GlassCard>
        <Text style={styles.rowLabel}>Email · {user?.email}</Text>
        <TextInput style={styles.input} placeholder="New email address" placeholderTextColor={COLORS.textMuted} value={newEmail} onChangeText={setNewEmail} autoCapitalize="none" />
        {!emailSent
          ? <GlassButton title="Send verification code" onPress={sendEmailCode} style={{ marginTop: 10 }} />
          : (<View>
            <TextInput style={styles.input} placeholder="6-digit code" placeholderTextColor={COLORS.textMuted} value={emailCode} onChangeText={setEmailCode} keyboardType="number-pad" maxLength={6} />
            <GlassButton title="Verify & change email" gold onPress={verifyEmail} style={{ marginTop: 10 }} />
          </View>)}
        {emailMsg ? <Text style={styles.msg}>{emailMsg}</Text> : null}
        <Text style={[styles.rowLabel, { marginTop: 16 }]}>Username · @{user?.username}</Text>
        <Text style={styles.meta}>Change your username from Profile — it stays in sync here.</Text>
      </GlassCard>

      <Text style={styles.group}>{t('setSecurity')}</Text>
      <GlassCard>
        <Text style={styles.rowLabel}>Change password</Text>
        <TextInput style={styles.input} placeholder="Current password" placeholderTextColor={COLORS.textMuted} value={currentPw} onChangeText={setCurrentPw} secureTextEntry />
        <TextInput style={styles.input} placeholder="New password" placeholderTextColor={COLORS.textMuted} value={newPw} onChangeText={setNewPw} secureTextEntry />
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
            <TextInput style={styles.input} placeholder="6-digit code from app" placeholderTextColor={COLORS.textMuted} value={twoFACode} onChangeText={setTwoFACode} keyboardType="number-pad" maxLength={6} />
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
        <View style={styles.opts}>{['Small', 'Medium', 'Large'].map((f) => (
          <TouchableOpacity key={f} style={[styles.opt, settings.fontSize === f && styles.optActive]} onPress={() => updateSettings({ fontSize: f })}><Text style={styles.optText}>{f}</Text></TouchableOpacity>
        ))}</View>
        <Text style={[styles.rowLabel, { marginTop: 14 }]}>Default reading mode</Text>
        <View style={styles.opts}>{['Light', 'Dark', 'Old Book'].map((m) => (
          <TouchableOpacity key={m} style={[styles.opt, settings.readingMode === m && styles.optActive]} onPress={() => updateSettings({ readingMode: m })}><Text style={styles.optText}>{m}</Text></TouchableOpacity>
        ))}</View>
        <View style={styles.switchRow}><Text style={styles.rowLabel}>Notifications</Text><Switch value={settings.notifications} onValueChange={(v) => updateSettings({ notifications: v })} /></View>
        <View style={styles.switchRow}><Text style={styles.rowLabel}>Download over Wi-Fi only</Text><Switch value={settings.wifiOnly} onValueChange={(v) => updateSettings({ wifiOnly: v })} /></View>
      </GlassCard>

      <Text style={styles.group}>{t('setLanguage')}</Text>
      <GlassCard>
        {LANGUAGES.map((l) => (
          <TouchableOpacity key={l} style={styles.langRow} onPress={() => updateSettings({ language: l })}>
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
        <TouchableOpacity onPress={() => Alert.alert('Developer', 'Admin Panel is a separate website (Firebase free hosting, e.g. admin.golpoverse.com).')}><Text style={[styles.meta, { color: COLORS.pale }]}>Open the developer website →</Text></TouchableOpacity>
      </GlassCard>

      <Text style={styles.group}>{t('setSession')}</Text>
      <GlassButton title="Log out" onPress={() => Alert.alert('Log out?', 'You will need to log in again.', [{ text: 'Cancel' }, { text: 'Log out', onPress: logout }])} />
      <Text style={styles.foot}>Golpoverse 1.0.0 · Sample data</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  title: { color: COLORS.text, fontSize: 28, fontWeight: '900' },
  group: { color: COLORS.pale, fontSize: 13, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 22, marginBottom: 8 },
  rowLabel: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
  meta: { color: COLORS.textMuted, marginTop: 6, lineHeight: 19 },
  msg: { color: COLORS.gold, marginTop: 10, lineHeight: 19 },
  input: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 13, color: COLORS.text, marginTop: 10 },
  divider: { height: 1, backgroundColor: COLORS.rim, marginVertical: 16 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  opts: { flexDirection: 'row', gap: 8, marginTop: 8 },
  opt: { flex: 1, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  optActive: { backgroundColor: COLORS.pillActive },
  optText: { color: COLORS.text, fontWeight: '700' },
  qr: { alignItems: 'center', backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 18, marginTop: 10 },
  langRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: COLORS.rim },
  tick: { color: COLORS.success, fontWeight: '800' },
  foot: { color: COLORS.textMuted, marginTop: 18, textAlign: 'center', fontSize: 12 },
});

import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Switch, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { checkUsernameAvailable } from '../data/users';
import { COLORS } from '../utils/theme';
import { GlassCard, GlassButton } from '../components/Glass';
import { BookIcon } from '../components/Icon';

// Login first; Sign up is the second tab.
// Sign up: name, unique username with AUTO availability check (no Check
// button), email/phone, password. Real accounts use Firebase Auth
// (Email/Password); the demo account button logs in locally for UI testing.
// 2FA: if on, login asks for the 6-digit code.
export default function AuthScreen() {
  const { login, signUp, loginWithDemo, verify2FA, pending2FA, t } = useApp();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [sugg, setSugg] = useState([]);

  const usernameCheck = tab === 'signup' ? checkUsernameAvailable(username) : { state: 'empty' };

  const onUsernameChange = (v) => {
    const lower = v.toLowerCase();
    setUsername(lower);
    const c = checkUsernameAvailable(lower);
    setSugg(c.state === 'taken' ? c.suggestions || [] : []);
  };

  const doLogin = async () => {
    if (!identifier.trim() || !password) { setError('Enter your username, phone or email and password.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setError('');
    setBusy(true);
    const r = await login({ identifier, password, rememberMe });
    setBusy(false);
    if (r && !r.ok && !r.needs2FA) setError(r.message || 'Something went wrong — try again.');
  };

  const doVerify2FA = async () => {
    setBusy(true);
    const r = await verify2FA(code);
    setBusy(false);
    if (!r.ok) setError(r.message);
  };

  const doSignUp = async () => {
    if (!name.trim() || !email.trim() || !password) { setError('Fill in name, email and password.'); return; }
    setError('');
    setBusy(true);
    const r = await signUp({ name, username, email, password });
    setBusy(false);
    if (!r.ok) setError(r.message);
  };

  const doDemoLogin = () => {
    setError('');
    loginWithDemo();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.wrap}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoBox}><BookIcon size={34} color="#FFFFFF" /></View>
        <Text style={styles.title}>Golpoverse</Text>
        <Text style={styles.tagline}>গল্পের জগৎ, এক জায়গায়</Text>

        <GlassCard style={styles.card}>
          <View style={styles.tabs}>
            <TouchableOpacity style={[styles.tab, tab === 'login' && styles.tabActive]} onPress={() => setTab('login')}>
              <Text style={styles.tabText}>{t('authLogin')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, tab === 'signup' && styles.tabActive]} onPress={() => setTab('signup')}>
              <Text style={styles.tabText}>{t('authSignup')}</Text>
            </TouchableOpacity>
          </View>

          {pending2FA ? (
            <View>
              <Text style={styles.heading}>{t('auth2fa')}</Text>
              <Text style={styles.sub}>{t('auth2faSub')}</Text>
              <TextInput style={styles.input} placeholder="6-digit code" placeholderTextColor={COLORS.textMuted} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} />
              <GlassButton title={busy ? t('authWait') : t('authVerify')} onPress={doVerify2FA} gold />
            </View>
          ) : tab === 'login' ? (
            <View>
              <Text style={styles.heading}>{t('authWelcome')}</Text>
              <Text style={styles.sub}>{t('authWelcomeSub')}</Text>
              <Text style={styles.label}>{t('authIdentifier')}</Text>
              <TextInput style={styles.input} placeholder="e.g. golpo.reader" placeholderTextColor={COLORS.textMuted} value={identifier} onChangeText={setIdentifier} autoCapitalize="none" />
              <Text style={styles.label}>{t('authPassword')}</Text>
              <View style={styles.passRow}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Your password" placeholderTextColor={COLORS.textMuted} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                <TouchableOpacity onPress={() => setShowPass(!showPass)}><Text style={styles.show}>{showPass ? 'Hide' : 'Show'}</Text></TouchableOpacity>
              </View>
              <View style={styles.row}>
                <View style={styles.row}><Text style={styles.small}>{t('authRemember')}</Text><Switch value={rememberMe} onValueChange={setRememberMe} /></View>
                <TouchableOpacity><Text style={styles.link}>{t('authForgot')}</Text></TouchableOpacity>
              </View>
              <GlassButton title={busy ? t('authWait') : t('authLogin')} onPress={doLogin} gold />
              <GlassButton title={t('authDemo')} onPress={doDemoLogin} style={{ marginTop: 10 }} />
            </View>
          ) : (
            <View>
              <Text style={styles.heading}>{t('authCreate')}</Text>
              <Text style={styles.sub}>{t('authCreateSub')}</Text>
              <Text style={styles.label}>{t('authName')}</Text>
              <TextInput style={styles.input} placeholder="Your name" placeholderTextColor={COLORS.textMuted} value={name} onChangeText={setName} />
              <Text style={styles.label}>{t('authUsername')}</Text>
              <TextInput style={styles.input} placeholder="e.g. riya.reads" placeholderTextColor={COLORS.textMuted} value={username} onChangeText={onUsernameChange} autoCapitalize="none" />
              {usernameCheck.state === 'available' ? <Text style={[styles.check, { color: COLORS.success }]}>✓ This username is available.</Text> : null}
              {usernameCheck.state === 'taken' ? <Text style={[styles.check, { color: COLORS.danger }]}>✕ {usernameCheck.message}</Text> : null}
              {usernameCheck.state === 'invalid' ? <Text style={[styles.check, { color: COLORS.danger }]}>{usernameCheck.message}</Text> : null}
              {sugg.map((s) => (
                <TouchableOpacity key={s} onPress={() => onUsernameChange(s)}><Text style={styles.sugg}>Try @{s}</Text></TouchableOpacity>
              ))}
              <Text style={styles.label}>{t('authEmail')}</Text>
              <TextInput style={styles.input} placeholder="Email or phone" placeholderTextColor={COLORS.textMuted} value={email} onChangeText={setEmail} autoCapitalize="none" />
              <Text style={styles.label}>{t('authPassword')}</Text>
              <TextInput style={styles.input} placeholder="At least 6 characters" placeholderTextColor={COLORS.textMuted} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
              <GlassButton title={busy ? t('authWait') : t('authCreateBtn')} onPress={doSignUp} gold />
            </View>
          )}
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </GlassCard>
        <Text style={styles.foot}>Golpoverse · Design demo · Sample data</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 20, paddingBottom: 60, alignItems: 'center' },
  logoBox: { width: 72, height: 72, borderRadius: 20, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center', marginTop: 30 },
  title: { color: COLORS.text, fontSize: 34, fontWeight: '900', marginTop: 12 },
  tagline: { color: COLORS.textMuted, fontSize: 15, marginBottom: 20 },
  card: { width: '100%' },
  tabs: { flexDirection: 'row', backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, padding: 4, marginBottom: 18 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 999 },
  tabActive: { backgroundColor: COLORS.pillActive },
  tabText: { color: COLORS.text, fontWeight: '700' },
  heading: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
  sub: { color: COLORS.textMuted, marginTop: 6, marginBottom: 14, lineHeight: 20 },
  label: { color: COLORS.text, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 13, color: COLORS.text, fontSize: 15 },
  passRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  show: { color: COLORS.pale, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 12 },
  small: { color: COLORS.text, marginRight: 8 },
  link: { color: COLORS.pale, textDecorationLine: 'underline' },
  check: { marginTop: 6, fontWeight: '700' },
  sugg: { color: COLORS.gold, marginTop: 4 },
  error: { color: COLORS.danger, marginTop: 12, textAlign: 'center' },
  foot: { color: COLORS.textMuted, marginTop: 18, fontSize: 12 },
});

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Switch, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { checkUsernameAvailable } from '../data/users';
import { GlassCard, GlassButton, PrimaryButton } from '../components/Glass';

// Login first; Sign up is the second tab.
// Sign up: name, unique username with AUTO availability check (local +
// remote Firestore check, debounced), email/phone, password. Real
// accounts use Firebase Auth (Email/Password); the demo account button
// logs in locally for UI testing. 2FA: if on, login asks for the
// 6-digit code. Forgot password is a 3-step flow with a real Firebase
// reset email; a deep link (golpoverse://reset?oobCode=…) jumps to step 3.
// Build #9: Peekaboo logo, deep-green PrimaryButton, theme-aware.
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');

export default function AuthScreen() {
  const {
    login, signUp, loginWithDemo, verify2FA, pending2FA, t, theme,
    sendPasswordReset, confirmNewPassword, pendingResetCode, checkUsernameRemote, showToast,
  } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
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
  const [remoteState, setRemoteState] = useState(null); // 'checking' | 'taken' | 'available' | 'unknown'
  const remoteTimer = useRef(null);

  // Forgot password: 0 = off, 1 = email, 2 = inbox, 3 = new password.
  const [forgotStep, setForgotStep] = useState(0);
  const [resetEmail, setResetEmail] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // A reset deep link opens step 3 directly.
  useEffect(() => {
    if (pendingResetCode) setForgotStep(3);
  }, [pendingResetCode]);
  useEffect(() => () => {
    if (remoteTimer.current) clearTimeout(remoteTimer.current);
  }, []);

  const usernameCheck = tab === 'signup' ? checkUsernameAvailable(username) : { state: 'empty' };

  const onUsernameChange = (v) => {
    const lower = v.toLowerCase();
    setUsername(lower);
    setRemoteState(null);
    const c = checkUsernameAvailable(lower);
    setSugg(c.state === 'taken' ? c.suggestions || [] : []);
    if (c.state === 'available') {
      // Remote check (Firestore usernames registry), debounced.
      setRemoteState('checking');
      if (remoteTimer.current) clearTimeout(remoteTimer.current);
      remoteTimer.current = setTimeout(async () => {
        const r = await checkUsernameRemote(lower);
        setRemoteState(r.state);
      }, 600);
    }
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

  const doSendReset = async () => {
    const mail = resetEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { setError('Enter a valid email address.'); return; }
    setError('');
    setBusy(true);
    const r = await sendPasswordReset(mail);
    setBusy(false);
    if (r.ok) {
      showToast(t('resetSent'));
      setForgotStep(2);
    } else {
      setError(r.message || 'Something went wrong — try again.');
    }
  };

  const doResend = async () => {
    const r = await sendPasswordReset(resetEmail.trim());
    if (r.ok) showToast(t('resetSent'));
    else setError(r.message || 'Something went wrong — try again.');
  };

  const doSaveNewPassword = async () => {
    if (!newPw || newPw.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (newPw !== confirmPw) { setError(t('passwordsNoMatch')); return; }
    setError('');
    setBusy(true);
    const r = await confirmNewPassword(pendingResetCode, newPw);
    setBusy(false);
    if (r.ok) {
      setForgotStep(0);
      setTab('login');
      setNewPw('');
      setConfirmPw('');
      showToast(t('passwordChanged'));
    } else {
      setError(r.message || 'Something went wrong — try again.');
    }
  };

  const usernameHint = () => {
    if (usernameCheck.state === 'available') {
      if (remoteState === 'checking') return { text: t('checking'), color: theme.textMuted };
      if (remoteState === 'taken') return { text: '✕ This username is already taken.', color: theme.danger };
      return { text: '✓ This username is available.', color: theme.success };
    }
    if (usernameCheck.state === 'taken') return { text: `✕ ${usernameCheck.message}`, color: theme.danger };
    if (usernameCheck.state === 'invalid') return { text: usernameCheck.message, color: theme.danger };
    return null;
  };
  const hint = usernameHint();

  const renderForgot = () => (
    <View>
      <View style={styles.progress}>
        {[1, 2, 3].map((n) => (
          <View key={n} style={[styles.progressSeg, n <= forgotStep && styles.progressSegOn]} />
        ))}
      </View>
      {forgotStep === 1 ? (
        <View>
          <Text style={styles.heading}>{t('forgotTitle')}</Text>
          <Text style={styles.sub}>{t('forgotSub')}</Text>
          <Text style={styles.label}>{t('authEmail')}</Text>
          <TextInput style={styles.input} placeholder="you@example.com" placeholderTextColor={theme.textMuted} value={resetEmail} onChangeText={setResetEmail} autoCapitalize="none" keyboardType="email-address" />
          <PrimaryButton title={busy ? t('authWait') : t('sendResetLink')} onPress={doSendReset} style={{ marginTop: 16 }} />
          <TouchableOpacity activeOpacity={0.85} onPress={() => setForgotStep(0)} style={styles.centerBtn}>
            <Text style={styles.link}>{t('backToLogin')}</Text>
          </TouchableOpacity>
        </View>
      ) : forgotStep === 2 ? (
        <View>
          <Text style={styles.heading}>{t('checkInbox')}</Text>
          <Text style={styles.sub}>{t('checkInboxSub')}</Text>
          <Text style={styles.emailLine}>{resetEmail}</Text>
          <PrimaryButton title={t('openedLink')} onPress={() => setForgotStep(3)} style={{ marginTop: 16 }} />
          <GlassButton title={t('resendEmail')} onPress={doResend} style={{ marginTop: 10 }} />
          <TouchableOpacity activeOpacity={0.85} onPress={() => setForgotStep(0)} style={styles.centerBtn}>
            <Text style={styles.link}>{t('backToLogin')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          <Text style={styles.heading}>{t('newPasswordTitle')}</Text>
          <Text style={styles.sub}>{t('newPassword')}</Text>
          <Text style={styles.label}>{t('newPassword')}</Text>
          <TextInput style={styles.input} placeholder="At least 6 characters" placeholderTextColor={theme.textMuted} value={newPw} onChangeText={setNewPw} secureTextEntry />
          <Text style={styles.label}>{t('confirmPassword')}</Text>
          <TextInput style={styles.input} placeholder="Repeat the new password" placeholderTextColor={theme.textMuted} value={confirmPw} onChangeText={setConfirmPw} secureTextEntry />
          {pendingResetCode ? (
            <PrimaryButton title={busy ? t('authWait') : t('saveNewPassword')} onPress={doSaveNewPassword} style={{ marginTop: 16 }} />
          ) : (
            <View>
              <Text style={styles.note}>{t('resetLinkNote')}</Text>
              <GlassButton title={t('backToLogin')} onPress={() => setForgotStep(0)} style={{ marginTop: 14 }} />
            </View>
          )}
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.wrap}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Image source={PEEKABOO} style={styles.logoImg} />
        <Text style={styles.title}>Golpoverse</Text>
        <Text style={styles.tagline}>গল্পের জগৎ, এক জায়গায়</Text>

        <GlassCard style={styles.card}>
          {pending2FA ? (
            <View>
              <Text style={styles.heading}>{t('auth2fa')}</Text>
              <Text style={styles.sub}>{t('auth2faSub')}</Text>
              <TextInput style={styles.input} placeholder="6-digit code" placeholderTextColor={theme.textMuted} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} />
              <PrimaryButton title={busy ? t('authWait') : t('authVerify')} onPress={doVerify2FA} style={{ marginTop: 16 }} />
            </View>
          ) : forgotStep > 0 ? (
            renderForgot()
          ) : (
            <View>
              <View style={styles.tabs}>
                <TouchableOpacity style={[styles.tab, tab === 'login' && styles.tabActive]} activeOpacity={0.85} onPress={() => setTab('login')}>
                  <Text style={styles.tabText}>{t('authLogin')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tab, tab === 'signup' && styles.tabActive]} activeOpacity={0.85} onPress={() => setTab('signup')}>
                  <Text style={styles.tabText}>{t('authSignup')}</Text>
                </TouchableOpacity>
              </View>

              {tab === 'login' ? (
                <View>
                  <Text style={styles.heading}>{t('authWelcome')}</Text>
                  <Text style={styles.sub}>{t('authWelcomeSub')}</Text>
                  <Text style={styles.label}>{t('authIdentifier')}</Text>
                  <TextInput style={styles.input} placeholder="e.g. golpo.reader" placeholderTextColor={theme.textMuted} value={identifier} onChangeText={setIdentifier} autoCapitalize="none" />
                  <Text style={styles.label}>{t('authPassword')}</Text>
                  <View style={styles.passRow}>
                    <TextInput style={[styles.input, { flex: 1 }]} placeholder="Your password" placeholderTextColor={theme.textMuted} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                    <TouchableOpacity activeOpacity={0.85} onPress={() => setShowPass(!showPass)}><Text style={styles.show}>{showPass ? 'Hide' : 'Show'}</Text></TouchableOpacity>
                  </View>
                  <View style={styles.row}>
                    <View style={styles.row}><Text style={styles.small}>{t('authRemember')}</Text><Switch value={rememberMe} onValueChange={setRememberMe} /></View>
                    <TouchableOpacity activeOpacity={0.85} onPress={() => { setResetEmail(identifier.includes('@') ? identifier : ''); setForgotStep(1); }}>
                      <Text style={styles.link}>{t('authForgot')}</Text>
                    </TouchableOpacity>
                  </View>
                  <PrimaryButton title={busy ? t('authWait') : t('authLogin')} onPress={doLogin} />
                  <GlassButton title={t('authDemo')} onPress={doDemoLogin} style={{ marginTop: 10 }} />
                </View>
              ) : (
                <View>
                  <Text style={styles.heading}>{t('authCreate')}</Text>
                  <Text style={styles.sub}>{t('authCreateSub')}</Text>
                  <Text style={styles.label}>{t('authName')}</Text>
                  <TextInput style={styles.input} placeholder="Your name" placeholderTextColor={theme.textMuted} value={name} onChangeText={setName} />
                  <Text style={styles.label}>{t('authUsername')}</Text>
                  <TextInput style={styles.input} placeholder="e.g. riya.reads" placeholderTextColor={theme.textMuted} value={username} onChangeText={onUsernameChange} autoCapitalize="none" />
                  {hint ? <Text style={[styles.check, { color: hint.color }]}>{hint.text}</Text> : null}
                  {sugg.map((s) => (
                    <TouchableOpacity key={s} activeOpacity={0.85} onPress={() => onUsernameChange(s)}><Text style={styles.sugg}>Try @{s}</Text></TouchableOpacity>
                  ))}
                  <Text style={styles.label}>{t('authEmail')}</Text>
                  <TextInput style={styles.input} placeholder="Email or phone" placeholderTextColor={theme.textMuted} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                  <Text style={styles.label}>{t('authPassword')}</Text>
                  <TextInput style={styles.input} placeholder="At least 6 characters" placeholderTextColor={theme.textMuted} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
                  <PrimaryButton title={busy ? t('authWait') : t('authCreateBtn')} onPress={doSignUp} style={{ marginTop: 16 }} />
                </View>
              )}
            </View>
          )}
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </GlassCard>
        <Text style={styles.foot}>Golpoverse · Design demo · Sample data</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 20, paddingBottom: 60, alignItems: 'center' },
  logoImg: { width: 92, height: 92, borderRadius: 24, marginTop: 30 },
  title: { color: theme.text, fontSize: 34, fontWeight: '900', marginTop: 12 },
  tagline: { color: theme.textMuted, fontSize: 15, marginBottom: 20 },
  card: { width: '100%' },
  tabs: { flexDirection: 'row', backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, padding: 4, marginBottom: 18 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 999 },
  tabActive: { backgroundColor: theme.pillActive },
  tabText: { color: theme.text, fontWeight: '700' },
  heading: { color: theme.text, fontSize: 22, fontWeight: '800' },
  sub: { color: theme.textMuted, marginTop: 6, marginBottom: 14, lineHeight: 20 },
  label: { color: theme.text, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 16, padding: 13, color: theme.text, fontSize: 15 },
  passRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  show: { color: theme.pale, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 12 },
  small: { color: theme.text, marginRight: 8 },
  link: { color: theme.pale, textDecorationLine: 'underline' },
  check: { marginTop: 6, fontWeight: '700' },
  sugg: { color: theme.gold, marginTop: 4 },
  error: { color: theme.danger, marginTop: 12, textAlign: 'center' },
  foot: { color: theme.textMuted, marginTop: 18, fontSize: 12 },
  progress: { flexDirection: 'row', gap: 6, marginBottom: 18 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: theme.rim },
  progressSegOn: { backgroundColor: theme.gold },
  emailLine: { color: theme.text, fontWeight: '800', fontSize: 16, marginTop: 4 },
  note: { color: theme.textMuted, lineHeight: 20, marginTop: 12 },
  centerBtn: { alignItems: 'center', marginTop: 14 },
});

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { checkUsernameAvailable } from '../data/users';
import { GlassButton, PrimaryButton } from '../components/Glass';
import { MailIcon, CheckIcon, ShieldIcon } from '../components/Icon';

// Auth — exact match with the fixed UI demo (real Firebase Auth kept;
// the demo's no-validation login is demo-only and is NOT copied):
// Login: Peekaboo logo + "Welcome back" + "Your stories are waiting
// for you", NO title block, NO Bengali tagline, NO demo-account button,
// "New here? Create account" link (no Log in / Sign up tabs).
// Password fields have the Show toggle INSIDE the field.
// Forgot password is a 3-step flow: step 3 needs a REAL oobCode from
// the email deep link (golpoverse://reset?oobCode=…) — "I opened the
// link" does NOT proceed without it — and a real "Save & log in"
// button that resets the password and signs in with the step-1 email +
// the new password, straight to Home.
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');

export default function AuthScreen() {
  const {
    login, signUp, verify2FA, pending2FA, t, theme,
    sendPasswordReset, confirmNewPassword, signInAfterReset,
    pendingResetCode, checkUsernameRemote, showToast,
    resolveResetAccount, maskEmail,
  } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot1' | 'forgot2' | 'forgot3'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [sugg, setSugg] = useState([]);
  const [remoteState, setRemoteState] = useState(null); // 'checking' | 'taken' | 'available' | 'unknown'
  const remoteTimer = useRef(null);

  // Forgot password: step-1 identifier (username or email), step-2
  // inbox, step-3 new password. resetEmail is the RESOLVED account
  // email (used to sign in after step 3); resetUser is the found
  // account shown on step 2.
  const [resetEmail, setResetEmail] = useState('');
  const [resetInput, setResetInput] = useState('');
  const [resetUser, setResetUser] = useState(null);
  const [loginHint, setLoginHint] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // A reset deep link opens step 3 directly.
  useEffect(() => {
    if (pendingResetCode) setMode('forgot3');
  }, [pendingResetCode]);
  useEffect(() => () => {
    if (remoteTimer.current) clearTimeout(remoteTimer.current);
  }, []);

  const usernameCheck = mode === 'signup' ? checkUsernameAvailable(username) : { state: 'empty' };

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

  const usernameHint = () => {
    const v = username.trim();
    if (!v) return null;
    if (usernameCheck.state === 'invalid') return { text: t('usernameRule'), bad: true };
    if (usernameCheck.state === 'taken') return { text: `@${v} ${t('taken')} @${v}.reads`, bad: true };
    if (usernameCheck.state === 'available') {
      if (remoteState === 'checking') return { text: t('checking'), bad: false };
      if (remoteState === 'taken') return { text: `@${v} ${t('taken')} @${v}.reads`, bad: true };
      return { text: `@${v} ${t('available')}`, bad: false };
    }
    return null;
  };
  const hint = usernameHint();

  const doLogin = async () => {
    if (!identifier.trim() || !password) { setError('Enter your username, phone or email and password.'); return; }
    if (password.length < 6) { setError(t('passShort')); return; }
    setError('');
    setBusy(true);
    const r = await login({ identifier, password });
    setBusy(false);
    if (r && r.ok) {
      const first = String(r.name || 'Sayed').split(' ')[0];
      showToast(t('welcomeBack').replace('Sayed', first));
    } else if (r && !r.ok && !r.needs2FA) {
      if (r.displayHint) {
        // Typed a display name ("Sayed") instead of the username
        // (@sayedr) — show the hint, do not proceed.
        setLoginHint(t('displayHint').replace('{user}', r.displayHint));
        setError('');
      } else {
        setError(r.message || 'Something went wrong — try again.');
        setLoginHint('');
      }
    }
  };

  const doVerify2FA = async () => {
    setBusy(true);
    const r = await verify2FA(code);
    setBusy(false);
    if (!r.ok) setError(r.message);
  };

  const doSignUp = async () => {
    if (!name.trim() || !email.trim() || !password) { setError('Fill in name, email and password.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError(t('emailInvalid')); return; }
    if (password.length < 6) { setError(t('passShort')); return; }
    setError('');
    setBusy(true);
    const r = await signUp({ name, username, email, password });
    setBusy(false);
    if (r && r.ok) showToast(t('accountCreated'));
    else if (r && !r.ok) setError(r.message);
  };

  const doSendReset = async () => {
    const v = resetInput.trim();
    if (!v) { setError(t('enterId')); return; }
    setError('');
    setBusy(true);
    // Resolve the username (or email) to the account email first —
    // an unknown username is an error, never a pretend-sent email.
    const resolved = await resolveResetAccount(v);
    if (!resolved.ok) { setBusy(false); setError(resolved.message || 'Something went wrong — try again.'); return; }
    const r = await sendPasswordReset(resolved.email);
    setBusy(false);
    if (r.ok) {
      setResetEmail(resolved.email);
      setResetUser({ username: resolved.username || '', name: resolved.name || '' });
      showToast(t('resetSent'));
      setMode('forgot2');
    } else {
      setError(r.message || 'Something went wrong — try again.');
    }
  };

  const doResend = async () => {
    const r = await sendPasswordReset(resetEmail.trim());
    if (r.ok) showToast(t('resetSent'));
    else setError(r.message || 'Something went wrong — try again.');
  };

  // Step 2 → step 3 ONLY with a valid reset code from the email link.
  const doOpenedLink = () => {
    if (!pendingResetCode) { setError(t('resetLinkOpenFirst')); return; }
    setError('');
    setMode('forgot3');
  };

  const doSaveNewPassword = async () => {
    if (!newPw || newPw.length < 6) { setError(t('passShort')); return; }
    if (newPw !== confirmPw) { setError(t('passMismatch')); return; }
    setError('');
    setBusy(true);
    const r = await confirmNewPassword(pendingResetCode, newPw);
    if (!r.ok) { setBusy(false); setError(r.message || 'Something went wrong — try again.'); return; }
    // Reset worked — sign in with the step-1 email + the new password,
    // straight to Home.
    const s = await signInAfterReset(resetEmail.trim(), newPw);
    setBusy(false);
    if (!s.ok) { setError(s.message || 'Something went wrong — try again.'); return; }
    setMode('login');
    setNewPw('');
    setConfirmPw('');
    showToast(t('passChanged'));
  };

  const goLogin = () => { setError(''); setMode('login'); };
  const goSignup = () => { setError(''); setMode('signup'); };

  const passField = (label, value, onChange, show, setShow) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inwrap}>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor={theme.textMuted}
          value={value}
          onChangeText={onChange}
          secureTextEntry={!show}
          autoCapitalize="none"
        />
        <TouchableOpacity activeOpacity={0.85} onPress={() => setShow(!show)} style={styles.eye}>
          <Text style={styles.eyeText}>{show ? t('hide') : t('show')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const steps = (n) => (
    <View style={styles.progress}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={[styles.progressSeg, i <= n && styles.progressSegOn]} />
      ))}
    </View>
  );

  const backHead = (
    <View style={styles.backRow}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={goLogin}
        style={[styles.backBtn, { backgroundColor: theme.glass, borderColor: theme.rim }]}
      >
        <Text style={[styles.backArrow, { color: theme.text }]}>‹</Text>
      </TouchableOpacity>
      <Image source={PEEKABOO} style={styles.backLogo} />
      <Text style={styles.backTitle}>{t('forgotTitle')}</Text>
    </View>
  );

  const renderForgot = () => {
    if (mode === 'forgot1') {
      return (
        <View>
          {backHead}
          {steps(1)}
          <View style={styles.bigIcon}><MailIcon size={36} color="#7FE0AB" /></View>
          <Text style={styles.centerH}>{t('resetTitle')}</Text>
          <Text style={styles.centerSub}>{t('resetSub')}</Text>
          <View style={styles.field}>
            <Text style={styles.label}>{t('userOrEmail')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('forgotPh')}
              placeholderTextColor={theme.textMuted}
              value={resetInput}
              onChangeText={setResetInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <PrimaryButton title={busy ? t('authWait') : t('sendReset')} onPress={doSendReset} style={{ marginTop: 16 }} />
        </View>
      );
    }
    if (mode === 'forgot2') {
      return (
        <View>
          {backHead}
          {steps(2)}
          <View style={styles.bigIcon}><CheckIcon size={36} color="#7FE0AB" /></View>
          <Text style={styles.centerH}>{t('checkInbox')}</Text>
          {resetUser && resetUser.username ? (
            <Text style={styles.foundLine}>
              {resetUser.name ? `${resetUser.name} (@${resetUser.username})` : `@${resetUser.username}`}
            </Text>
          ) : null}
          <Text style={styles.centerSub}>
            {t('checkInboxSub').split('{email}')[0]}
            <Text style={styles.emailBold}>{maskEmail(resetEmail)}</Text>
            {t('checkInboxSub').split('{email}')[1]}
          </Text>
          <PrimaryButton title={t('openedLink')} onPress={doOpenedLink} style={{ marginTop: 16 }} />
          <GlassButton title={t('resend')} onPress={doResend} style={{ marginTop: 10 }} />
        </View>
      );
    }
    return (
      <View>
        {backHead}
        {steps(3)}
        <View style={styles.bigIcon}><ShieldIcon size={36} color="#7FE0AB" /></View>
        <Text style={styles.centerH}>{t('newPassTitle')}</Text>
        <Text style={styles.centerSub}>{t('newPassSub')}</Text>
        {passField(t('newPass'), newPw, setNewPw, showNewPw, setShowNewPw)}
        {passField(t('confirmPass'), confirmPw, setConfirmPw, showConfirmPw, setShowConfirmPw)}
        <PrimaryButton title={busy ? t('authWait') : t('saveLogin')} onPress={doSaveNewPassword} style={{ marginTop: 16 }} />
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.wrap}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]}
        keyboardShouldPersistTaps="handled"
      >
        {pending2FA ? (
          <View style={styles.auth}>
            <Image source={PEEKABOO} style={styles.logoImg} />
            <Text style={styles.heading}>{t('auth2fa')}</Text>
            <Text style={styles.sub}>{t('auth2faSub')}</Text>
            <TextInput
              style={styles.input}
              placeholder="6-digit code"
              placeholderTextColor={theme.textMuted}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
            />
            <PrimaryButton title={busy ? t('authWait') : t('authVerify')} onPress={doVerify2FA} style={{ marginTop: 16 }} />
          </View>
        ) : mode.startsWith('forgot') ? (
          <View style={styles.auth}>{renderForgot()}</View>
        ) : mode === 'signup' ? (
          <View style={styles.auth}>
            <Image source={PEEKABOO} style={styles.logoImg} />
            <Text style={styles.title}>{t('createTitle')}</Text>
            <Text style={styles.subCenter}>{t('createSub')}</Text>
            <View style={styles.field}>
              <Text style={styles.label}>{t('displayName')}</Text>
              <TextInput style={styles.input} placeholder="Sayed Hasan" placeholderTextColor={theme.textMuted} value={name} onChangeText={setName} />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>{t('username')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('usernamePh')}
                placeholderTextColor={theme.textMuted}
                value={username}
                onChangeText={onUsernameChange}
                autoCapitalize="none"
              />
              {hint ? <Text style={[styles.check, { color: hint.bad ? theme.danger : theme.success }]}>{hint.text}</Text> : null}
              {sugg.map((s) => (
                <TouchableOpacity key={s} activeOpacity={0.85} onPress={() => onUsernameChange(s)}>
                  <Text style={styles.sugg}>Try @{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>{t('email')}</Text>
              <TextInput
                style={styles.input}
                placeholder="you@email.com"
                placeholderTextColor={theme.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
            {passField(t('passLabel'), password, setPassword, showPass, setShowPass)}
            <PrimaryButton title={busy ? t('authWait') : t('signup')} onPress={doSignUp} style={{ marginTop: 6 }} />
            <Text style={styles.switchline}>
              {t('haveAccount')}{' '}
              <Text style={styles.switchLink} onPress={goLogin}>{t('login')}</Text>
            </Text>
          </View>
        ) : (
          <View style={styles.auth}>
            <Image source={PEEKABOO} style={styles.logoImg} />
            <Text style={styles.title}>{t('welcome')}</Text>
            <Text style={styles.subCenter}>{t('welcomeSub')}</Text>
            <View style={styles.field}>
              <Text style={styles.label}>{t('userLabel')}</Text>
              <TextInput
                style={styles.input}
                placeholder="sayedhasan"
                placeholderTextColor={theme.textMuted}
                value={identifier}
                onChangeText={(v) => { setIdentifier(v); setLoginHint(''); }}
                autoCapitalize="none"
              />
              {loginHint ? <Text style={[styles.check, { color: theme.danger }]}>{loginHint}</Text> : null}
            </View>
            {passField(t('passLabel'), password, setPassword, showPass, setShowPass)}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => { setResetInput(identifier); setResetUser(null); setError(''); setMode('forgot1'); }}
              style={styles.forgotBtn}
            >
              <Text style={styles.forgotText}>{t('forgot')}</Text>
            </TouchableOpacity>
            <PrimaryButton title={busy ? t('authWait') : t('login')} onPress={doLogin} />
            <Text style={styles.switchline}>
              {t('newHere')}{' '}
              <Text style={styles.switchLink} onPress={goSignup}>{t('createAccount')}</Text>
            </Text>
          </View>
        )}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 20, paddingBottom: 60 },
  auth: { width: '100%' },
  logoImg: { width: 92, height: 92, borderRadius: 27, marginTop: 26, marginBottom: 15, alignSelf: 'center' },
  title: { color: theme.text, fontSize: 25, fontWeight: '700', textAlign: 'center' },
  subCenter: { color: theme.textMuted, fontSize: 13.5, fontWeight: '500', textAlign: 'center', marginTop: 6, marginBottom: 26 },
  heading: { color: theme.text, fontSize: 22, fontWeight: '800', marginTop: 12 },
  sub: { color: theme.textMuted, marginTop: 6, marginBottom: 14, lineHeight: 20 },
  field: { marginBottom: 13 },
  label: { color: theme.text, fontSize: 12.5, fontWeight: '600', marginLeft: 4, marginBottom: 7 },
  inwrap: { position: 'relative' },
  input: {
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    borderRadius: 16,
    padding: 13,
    paddingRight: 58,
    color: theme.text,
    fontSize: 15,
    height: 53,
  },
  eye: {
    position: 'absolute',
    right: 7,
    top: 7,
    height: 39,
    minWidth: 46,
    borderRadius: 12,
    backgroundColor: theme.glassStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  eyeText: { color: theme.text, fontSize: 12, fontWeight: '700' },
  check: { marginTop: 7, marginLeft: 4, fontWeight: '600', fontSize: 12.5, minHeight: 16 },
  sugg: { color: theme.gold, marginTop: 4, marginLeft: 4 },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 16, padding: 9 },
  forgotText: { color: theme.gold, fontSize: 13.5, fontWeight: '700' },
  switchline: { textAlign: 'center', fontSize: 13.5, color: theme.textMuted, fontWeight: '500', marginTop: 18 },
  switchLink: { color: theme.gold, fontWeight: '700' },
  error: { color: theme.danger, marginTop: 12, textAlign: 'center', fontWeight: '600' },
  progress: { flexDirection: 'row', gap: 6, marginVertical: 18 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: theme.rim },
  progressSegOn: { backgroundColor: theme.gold },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  backBtn: { width: 41, height: 41, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  backArrow: { fontSize: 22, fontWeight: '700', lineHeight: 24 },
  backLogo: { width: 28, height: 28, borderRadius: 10 },
  backTitle: { fontSize: 20, fontWeight: '700', color: theme.text },
  bigIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(87,201,138,0.13)',
    borderWidth: 1.5,
    borderColor: 'rgba(87,201,138,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 18,
  },
  centerH: { textAlign: 'center', fontSize: 21, fontWeight: '700', color: theme.text },
  centerSub: { textAlign: 'center', color: theme.textMuted, fontSize: 13.5, fontWeight: '500', lineHeight: 22, marginTop: 8, marginHorizontal: 6, marginBottom: 22 },
  emailBold: { color: theme.text, fontWeight: '700' },
  foundLine: { textAlign: 'center', color: theme.text, fontWeight: '700', fontSize: 14.5, marginTop: 10 },
});

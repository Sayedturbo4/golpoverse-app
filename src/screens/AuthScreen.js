import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useApp } from '../context/AppContext';
import { checkUsernameAvailable } from '../data/users';
import { COLORS } from '../utils/theme';
import { GlassCard, GlassButton } from '../components/Glass';

// Login first; Sign up is the second tab.
// Sign up: name, unique username with AUTO availability check (no Check
// button), email/phone, password. 2FA: if on, login asks for the 6-digit code.
export default function AuthScreen() {
  const { login, signUp, verify2FA, pending2FA } = useApp();
  const [tab, setTab] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [sugg, setSugg] = useState([]);

  const usernameCheck = tab === 'signup' ? checkUsernameAvailable(username) : { state: 'empty' };

  const onUsernameChange = (v) => {
    setUsername(v);
    const c = checkUsernameAvailable(v);
    setSugg(c.state === 'taken' ? c.suggestions || [] : []);
  };

  const doLogin = () => {
    if (!identifier.trim() || !password) { setError('Enter your username, phone or email and password.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setError('');
    const r = login({ identifier, password, rememberMe });
    if (r && r.needs2FA) setError('');
  };

  const doVerify2FA = () => {
    const r = verify2FA(code);
    if (!r.ok) setError(r.message);
  };

  const doSignUp = () => {
    if (!name.trim() || !email.trim() || !password) { setError('Fill in name, email and password.'); return; }
    const r = signUp({ name, username, email, password });
    if (!r.ok) setError(r.message);
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <View style={styles.logoBox}><Text style={styles.logoIcon}>📖</Text></View>
      <Text style={styles.title}>Golpoverse</Text>
      <Text style={styles.tagline}>গল্পের জগৎ, এক জায়গায়</Text>

      <GlassCard style={styles.card}>
        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, tab === 'login' && styles.tabActive]} onPress={() => setTab('login')}>
            <Text style={styles.tabText}>Log in</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === 'signup' && styles.tabActive]} onPress={() => setTab('signup')}>
            <Text style={styles.tabText}>Sign up</Text>
          </TouchableOpacity>
        </View>

        {pending2FA ? (
          <View>
            <Text style={styles.heading}>Two-factor authentication</Text>
            <Text style={styles.sub}>Enter the 6-digit code from your authenticator app.</Text>
            <TextInput style={styles.input} placeholder="6-digit code" placeholderTextColor={COLORS.textMuted} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} />
            <GlassButton title="Verify & log in" onPress={doVerify2FA} gold />
          </View>
        ) : tab === 'login' ? (
          <View>
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.sub}>Log in with your username, phone or email to keep reading.</Text>
            <Text style={styles.label}>Username, phone or email</Text>
            <TextInput style={styles.input} placeholder="e.g. golpo.reader" placeholderTextColor={COLORS.textMuted} value={identifier} onChangeText={setIdentifier} autoCapitalize="none" />
            <Text style={styles.label}>Password</Text>
            <View style={styles.passRow}>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Your password" placeholderTextColor={COLORS.textMuted} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
              <TouchableOpacity onPress={() => setShowPass(!showPass)}><Text style={styles.show}>{showPass ? 'Hide' : 'Show'}</Text></TouchableOpacity>
            </View>
            <View style={styles.row}>
              <View style={styles.row}><Text style={styles.small}>Remember me</Text><Switch value={rememberMe} onValueChange={setRememberMe} /></View>
              <TouchableOpacity><Text style={styles.link}>Forgot password?</Text></TouchableOpacity>
            </View>
            <GlassButton title="Log in" onPress={doLogin} gold />
          </View>
        ) : (
          <View>
            <Text style={styles.heading}>Create your account</Text>
            <Text style={styles.sub}>One username for everything — like Facebook & Instagram.</Text>
            <Text style={styles.label}>Your name</Text>
            <TextInput style={styles.input} placeholder="Your name" placeholderTextColor={COLORS.textMuted} value={name} onChangeText={setName} />
            <Text style={styles.label}>Username (unique)</Text>
            <TextInput style={styles.input} placeholder="e.g. riya.reads" placeholderTextColor={COLORS.textMuted} value={username} onChangeText={onUsernameChange} autoCapitalize="none" />
            {usernameCheck.state === 'available' ? <Text style={[styles.check, { color: COLORS.success }]}>✓ This username is available.</Text> : null}
            {usernameCheck.state === 'taken' ? <Text style={[styles.check, { color: COLORS.danger }]}>✕ {usernameCheck.message}</Text> : null}
            {usernameCheck.state === 'invalid' ? <Text style={[styles.check, { color: COLORS.danger }]}>{usernameCheck.message}</Text> : null}
            {sugg.map((s) => (
              <TouchableOpacity key={s} onPress={() => onUsernameChange(s)}><Text style={styles.sugg}>Try @{s}</Text></TouchableOpacity>
            ))}
            <Text style={styles.label}>Email or phone</Text>
            <TextInput style={styles.input} placeholder="Email or phone" placeholderTextColor={COLORS.textMuted} value={email} onChangeText={setEmail} autoCapitalize="none" />
            <Text style={styles.label}>Password</Text>
            <TextInput style={styles.input} placeholder="At least 6 characters" placeholderTextColor={COLORS.textMuted} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
            <GlassButton title="Create account" onPress={doSignUp} gold />
          </View>
        )}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </GlassCard>
      <Text style={styles.foot}>Golpoverse · Design demo · Sample data</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 60, alignItems: 'center' },
  logoBox: { width: 72, height: 72, borderRadius: 20, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center', marginTop: 30 },
  logoIcon: { fontSize: 34 },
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

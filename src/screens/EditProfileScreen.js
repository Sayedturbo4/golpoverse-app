import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { checkUsernameAvailable } from '../data/users';
import { PLATFORMS, platformById, socialDisplay } from '../utils/socialLinks';
import { GlassCard, PrimaryButton } from '../components/Glass';
import { SocialIcon } from '../components/Icon';

// Edit Profile (in Settings, NOT on Profile): display name, username
// with live local + remote check, bio (140), address, gender, and
// social links — multiple per platform, optional labels, only exact
// duplicates refused, any link removable.
// NOTE (build #11): renaming a username updates the on-device
// username→email map and the Firestore 'usernames' registry
// (best-effort, in AppContext.updateProfile), so logging in with the
// new username works afterwards on this device.
const GENDERS = [
  { id: 'male', key: 'male' },
  { id: 'female', key: 'female' },
  { id: 'other', key: 'otherGender' },
  { id: 'prefer', key: 'preferNotSay' },
];

export default function EditProfileScreen({ navigation }) {
  const {
    user, updateProfile, t, theme, showToast, settings,
    addSocialLink, removeSocialLink, checkUsernameRemote,
  } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [address, setAddress] = useState(user?.address || 'Dhaka');
  const [gender, setGender] = useState(user?.gender || '');
  const [error, setError] = useState('');
  const [sugg, setSugg] = useState([]);
  const [remoteState, setRemoteState] = useState(null);
  const remoteTimer = useRef(null);

  const [platform, setPlatform] = useState('facebook');
  const [linkInput, setLinkInput] = useState('');
  const [linkLabel, setLinkLabel] = useState('');

  useEffect(() => () => {
    if (remoteTimer.current) clearTimeout(remoteTimer.current);
  }, []);

  const usernameCheck = checkUsernameAvailable(username);
  const usernameChanged = username.trim().toLowerCase() !== (user?.username || '');

  const onUsernameChange = (v) => {
    const lower = v.toLowerCase();
    setUsername(lower);
    setRemoteState(null);
    const c = checkUsernameAvailable(lower);
    setSugg(c.state === 'taken' ? c.suggestions || [] : []);
    if (c.state === 'available' && lower !== (user?.username || '')) {
      setRemoteState('checking');
      if (remoteTimer.current) clearTimeout(remoteTimer.current);
      remoteTimer.current = setTimeout(async () => {
        const r = await checkUsernameRemote(lower);
        setRemoteState(r.state);
      }, 600);
    }
  };

  const usernameHint = () => {
    if (!usernameChanged) return null;
    const v = username.trim();
    if (usernameCheck.state === 'available') {
      if (remoteState === 'checking') return { text: t('checking'), color: theme.textMuted };
      if (remoteState === 'taken') return { text: `@${v} ${t('taken')} @${v}.reads`, color: theme.danger };
      return { text: `@${v} ${t('available')}`, color: theme.success };
    }
    if (usernameCheck.state === 'taken') return { text: `@${v} ${t('taken')} @${v}.reads`, color: theme.danger };
    if (usernameCheck.state === 'invalid') return { text: t('usernameRule'), color: theme.danger };
    return null;
  };
  const hint = usernameHint();

  const save = async () => {
    if (!name.trim()) { setError(t('nameEmpty')); return; }
    if (usernameChanged) {
      const v = username.trim();
      if (usernameCheck.state !== 'available') {
        setError(usernameCheck.state === 'taken' ? `@${v} ${t('taken')} @${v}.reads` : t('usernameRule'));
        return;
      }
      if (remoteState === 'taken') { setError(`@${v} ${t('taken')} @${v}.reads`); return; }
      if (remoteState === 'checking') { setError(t('checking')); return; }
    }
    setError('');
    await updateProfile({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      bio: bio.trim(),
      address: address.trim() || 'Dhaka',
      gender,
    });
    showToast(t('profileUpdated'));
    navigation.goBack();
  };

  const doAddLink = () => {
    const r = addSocialLink(platform, linkInput, linkLabel);
    if (!r.ok) {
      showToast(r.reason === 'duplicate' ? t('socialAlready') : t('linkInvalid'));
      return;
    }
    setLinkInput('');
    setLinkLabel('');
    showToast(t('socialAdded'));
  };

  const p = platformById(platform);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.wrap}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(172, insets.bottom + 152) }]}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.goBack()}>
          <Text style={styles.back}>‹ {t('commonBack')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('editProfile')}</Text>

        <View style={styles.head}>
          {user?.photo ? (
            <Image source={{ uri: user.photo }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarInitial]}>
              <Text style={styles.avatarLetter}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View>
            <Text style={styles.headName}>{user?.name}</Text>
            <Text style={styles.headHandle}>@{user?.username} · {user?.address || 'Dhaka'}</Text>
          </View>
        </View>

        <GlassCard style={{ marginTop: 16 }}>
          <Text style={styles.label}>{t('displayName')}</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={theme.textMuted} />
          <Text style={styles.label}>{t('username')}</Text>
          <TextInput style={styles.input} value={username} onChangeText={onUsernameChange} autoCapitalize="none" placeholderTextColor={theme.textMuted} placeholder={t('usernamePh')} />
          {hint ? <Text style={[styles.check, { color: hint.color }]}>{hint.text}</Text> : null}
          {sugg.map((s) => (
            <TouchableOpacity key={s} activeOpacity={0.85} onPress={() => onUsernameChange(s)}><Text style={styles.sugg}>Try @{s}</Text></TouchableOpacity>
          ))}
          <Text style={styles.label}>{t('bio')}</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={bio}
            onChangeText={(v) => setBio(v.slice(0, 140))}
            placeholder={t('bioPh')}
            placeholderTextColor={theme.textMuted}
            multiline
          />
          <Text style={styles.counter}>{bio.length}/140</Text>
          <Text style={styles.label}>{t('address')}</Text>
          <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder={t('addressPh')} placeholderTextColor={theme.textMuted} />
          <Text style={styles.label}>{t('gender')}</Text>
          <View style={styles.chips}>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g.id}
                activeOpacity={0.85}
                style={[styles.chip, gender === g.id && styles.chipActive]}
                onPress={() => setGender(gender === g.id ? '' : g.id)}
              >
                <Text style={styles.chipText}>{t(g.key)}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {gender === '' ? <Text style={styles.meta}>{t('selectGender')}</Text> : null}
        </GlassCard>

        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.cardTitle}>{t('socialLinks')}</Text>
          <Text style={styles.meta}>{t('socialSub')}</Text>
          {(user?.socials || []).map((s, i) => (
            <View key={`${s.url}-${i}`} style={styles.socialRow}>
              <SocialIcon platform={s.platform} size={22} />
              <View style={{ flex: 1 }}>
                <Text style={styles.socialLabel}>{s.label || platformById(s.platform).label}</Text>
                <Text style={styles.socialUrl} numberOfLines={1}>{socialDisplay(s.url)}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => { removeSocialLink(i); showToast(t('socialRemoved')); }}
                hitSlop={8}
              >
                <Text style={styles.remove}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
          {(user?.socials || []).length === 0 ? <Text style={styles.meta}>{t('noSocials')}</Text> : null}

          <Text style={[styles.label, { marginTop: 16 }]}>{t('platform')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.platScroll}>
            {PLATFORMS.map((pl) => (
              <TouchableOpacity
                key={pl.id}
                activeOpacity={0.85}
                style={[styles.chip, platform === pl.id && styles.chipActive]}
                onPress={() => setPlatform(pl.id)}
              >
                <Text style={styles.chipText}>{pl.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={styles.label}>{t('linkOrUsername')}</Text>
          <TextInput
            style={styles.input}
            value={linkInput}
            onChangeText={setLinkInput}
            placeholder={p.ph}
            placeholderTextColor={theme.textMuted}
            autoCapitalize="none"
          />
          <Text style={styles.label}>{t('linkLabel')}</Text>
          <TextInput
            style={styles.input}
            value={linkLabel}
            onChangeText={setLinkLabel}
            placeholder={t('linkLabelPh')}
            placeholderTextColor={theme.textMuted}
          />
          <TouchableOpacity activeOpacity={0.85} style={styles.addBtn} onPress={doAddLink}>
            <Text style={styles.addBtnText}>+ {t('addLink')}</Text>
          </TouchableOpacity>
        </GlassCard>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title={t('saveChanges')} onPress={save} style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 172 },
  back: { color: theme.pale, fontSize: 16, fontWeight: '700' },
  title: { color: theme.text, fontSize: 26, fontWeight: '900', marginTop: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  avatarInitial: { backgroundColor: theme.glassStrong, borderWidth: 1, borderColor: theme.rim, alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { color: theme.text, fontSize: 24, fontWeight: '900' },
  headName: { color: theme.text, fontSize: 18, fontWeight: '800' },
  headHandle: { color: theme.textMuted, marginTop: 3 },
  label: { color: theme.text, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 16, padding: 13, color: theme.text, fontSize: 15 },
  bioInput: { minHeight: 76, textAlignVertical: 'top' },
  counter: { color: theme.textMuted, textAlign: 'right', marginTop: 4, fontSize: 12 },
  check: { marginTop: 6, fontWeight: '700' },
  sugg: { color: theme.gold, marginTop: 4 },
  meta: { color: theme.textMuted, marginTop: 6, lineHeight: 19 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8 },
  chipActive: { backgroundColor: theme.pillActive },
  chipText: { color: theme.text, fontWeight: '700' },
  cardTitle: { color: theme.text, fontSize: 18, fontWeight: '800' },
  socialRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: theme.rim },
  socialLabel: { color: theme.text, fontWeight: '700' },
  socialUrl: { color: theme.textMuted, marginTop: 2, fontSize: 13 },
  remove: { color: theme.danger, fontWeight: '800', fontSize: 16 },
  platScroll: { marginTop: 4 },
  addBtn: { backgroundColor: 'rgba(216,185,104,0.22)', borderWidth: 1, borderColor: 'rgba(216,185,104,0.55)', borderRadius: 999, paddingVertical: 11, alignItems: 'center', marginTop: 14 },
  addBtnText: { color: theme.gold, fontWeight: '800', fontSize: 15 },
  error: { color: theme.danger, marginTop: 12, textAlign: 'center' },
});

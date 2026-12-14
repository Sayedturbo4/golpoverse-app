import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Image, Switch, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../context/AppContext';
import { checkUsernameAvailable } from '../data/users';
import { COLORS } from '../utils/theme';
import { GlassCard } from '../components/Glass';
import { BookIcon, DownloadIcon, BellIcon, WifiIcon, SettingsIcon, LogoutIcon, CodeIcon, CameraIcon } from '../components/Icon';

// Profile: photo upload, edit name + username (auto-check), stats,
// My Library, Downloads (offline), toggles, Settings, Log out, Developer.
export default function ProfileScreen({ navigation }) {
  const { user, updateProfile, logout, settings, updateSettings, library, chaptersRead, unlocks, t } = useApp();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [msg, setMsg] = useState('');

  const check = checkUsernameAvailable(username);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission needed', 'Allow photo access to change your profile photo.'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!res.canceled && res.assets?.[0]?.uri) {
      updateProfile({ photo: res.assets[0].uri });
      setMsg('Profile photo updated.');
    }
  };

  const saveProfile = () => {
    if (username.toLowerCase() !== user.username && check.state !== 'available') {
      setMsg(check.message || 'Choose an available username.'); return;
    }
    updateProfile({ name: name.trim(), username: username.toLowerCase() });
    setMsg('Profile saved — updated everywhere, including Settings.');
  };

  const row = (iconNode, label, right, onPress) => (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <View style={styles.rowIcon}>{iconNode}</View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowRight}>{right || ''}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <Text style={styles.title}>{t('profTitle')}</Text>
      <GlassCard style={{ alignItems: 'center' }}>
        <TouchableOpacity onPress={pickPhoto} style={styles.avatarWrap}>
          {user?.photo ? <Image source={{ uri: user.photo }} style={styles.avatarImg} /> : <Text style={styles.avatarText}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>}
          <View style={styles.camera}><CameraIcon size={15} color="#FFFFFF" /></View>
        </TouchableOpacity>
        <TouchableOpacity onPress={pickPhoto}><Text style={styles.changePhoto}>Change photo</Text></TouchableOpacity>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.handle}>@{user?.username} · Dhaka</Text>
      </GlassCard>

      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statNum}>{user?.coins ?? 250}</Text><Text style={styles.statLabel}>Coins</Text></View>
        <View style={styles.stat}><Text style={styles.statNum}>{Object.keys(unlocks).length}</Text><Text style={styles.statLabel}>Unlocked</Text></View>
        <View style={styles.stat}><Text style={styles.statNum}>{chaptersRead}</Text><Text style={styles.statLabel}>Chapters read</Text></View>
      </View>

      <GlassCard>
        <Text style={styles.cardTitle}>{t('profEdit')}</Text>
        <Text style={styles.meta}>{t('profEditHint')}</Text>
        <Text style={styles.label}>{t('profName')}</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={COLORS.textMuted} />
        <Text style={styles.label}>{t('profUsername')}</Text>
        <TextInput style={styles.input} value={username} onChangeText={(v) => setUsername(v.toLowerCase())} autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
        {check.state === 'available' && username.toLowerCase() !== user?.username ? <Text style={[styles.check, { color: COLORS.success }]}>✓ This username is available.</Text> : null}
        {check.state === 'taken' && username.toLowerCase() !== user?.username ? <Text style={[styles.check, { color: COLORS.danger }]}>✕ {check.message}</Text> : null}
        <TouchableOpacity style={styles.save} onPress={saveProfile}><Text style={styles.saveText}>{t('profSave')}</Text></TouchableOpacity>
        {msg ? <Text style={styles.msg}>{msg}</Text> : null}
      </GlassCard>

      <GlassCard style={{ marginTop: 14 }}>
        {row(<BookIcon size={19} color={COLORS.text} />, t('profLibrary'), `${library.length} stories`, () => navigation.navigate('Library'))}
        {row(<DownloadIcon size={19} color={COLORS.text} />, t('profDownloads'), t('profOffline'), null)}
        <View style={styles.row}><View style={styles.rowIcon}><BellIcon size={19} color={COLORS.text} /></View><Text style={styles.rowLabel}>{t('profNotif')}</Text><Switch value={settings.notifications} onValueChange={(v) => updateSettings({ notifications: v })} /></View>
        <View style={styles.row}><View style={styles.rowIcon}><WifiIcon size={19} color={COLORS.text} /></View><Text style={styles.rowLabel}>{t('profWifi')}</Text><Switch value={settings.wifiOnly} onValueChange={(v) => updateSettings({ wifiOnly: v })} /></View>
        {row(<SettingsIcon size={19} color={COLORS.text} />, t('profSettings'), t('profAccount'), () => navigation.navigate('Settings'))}
        {row(<LogoutIcon size={19} color={COLORS.text} />, t('profLogout'), t('profLogoutSub'), () => Alert.alert('Log out?', 'You will need to log in again to keep reading.', [{ text: 'Cancel' }, { text: 'Log out', onPress: logout }]))}
        {row(<CodeIcon size={19} color={COLORS.text} />, t('profDev'), t('profAdmin'), () => Alert.alert('Developer', 'Admin Panel is a separate website (Firebase free hosting, e.g. admin.golpoverse.com). It opens in your browser.'))}
      </GlassCard>
      <Text style={styles.foot}>Golpoverse · Design demo · Sample data</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  title: { color: COLORS.text, fontSize: 28, fontWeight: '900', marginBottom: 12 },
  avatarWrap: { width: 96, height: 96, borderRadius: 48, backgroundColor: COLORS.glassStrong, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: 96, height: 96, borderRadius: 48 },
  avatarText: { color: COLORS.text, fontSize: 38, fontWeight: '900' },
  camera: { position: 'absolute', right: -2, bottom: -2, width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.green, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center' },
  changePhoto: { color: COLORS.pale, fontWeight: '700', marginTop: 10 },
  name: { color: COLORS.text, fontSize: 22, fontWeight: '800', marginTop: 10 },
  handle: { color: COLORS.textMuted, marginTop: 4 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 14 },
  stat: { flex: 1, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 18, padding: 14, alignItems: 'center' },
  statNum: { color: COLORS.text, fontSize: 22, fontWeight: '900' },
  statLabel: { color: COLORS.textMuted, marginTop: 4 },
  cardTitle: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  meta: { color: COLORS.textMuted, marginTop: 6, lineHeight: 19 },
  label: { color: COLORS.text, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 13, color: COLORS.text },
  check: { marginTop: 6, fontWeight: '700' },
  save: { backgroundColor: COLORS.pillActive, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 999, paddingVertical: 12, alignItems: 'center', marginTop: 14 },
  saveText: { color: COLORS.text, fontWeight: '800' },
  msg: { color: COLORS.gold, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: COLORS.rim },
  rowIcon: { width: 22, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { color: COLORS.text, fontWeight: '700', flex: 1 },
  rowRight: { color: COLORS.textMuted },
  foot: { color: COLORS.textMuted, marginTop: 16, textAlign: 'center', fontSize: 12 },
});

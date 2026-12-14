import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Switch, Alert, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../context/AppContext';
import { LIBRARY_STORIES } from '../data/stories';
import { coverColors } from '../data/covers';
import { BADGES } from '../data/badges';
import { platformById, socialDisplay } from '../utils/socialLinks';
import { GlassCard } from '../components/Glass';
import { BookIcon, DownloadIcon, CameraIcon, BadgeIcon, SocialIcon, ExternalLinkIcon } from '../components/Icon';
import CoverPicker from '../components/CoverPicker';

// Profile (final demo order): cover + avatar + name/badges + stats,
// My Library, Downloads, "Show About publicly" toggle, About card
// (Address, Gender), Social links at the very bottom. About + socials
// show only when public; otherwise a private note. Editing lives in
// Settings → Edit profile — no inline editing here, no menu rows.
// Build #9: theme-aware; cover is a preset colour pair or an upload
// (the demo's photos can't be snapshot-pushed).
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');
const GENDER_KEYS = { male: 'male', female: 'female', other: 'otherGender', prefer: 'preferNotSay' };

export default function ProfileScreen({ navigation }) {
  const { user, updateProfile, unlocks, library, chaptersRead, t, theme, showToast, setAboutPublic } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [coverPicker, setCoverPicker] = useState(false);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission needed', 'Allow photo access to change your profile photo.'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!res.canceled && res.assets?.[0]?.uri) {
      updateProfile({ photo: res.assets[0].uri });
      showToast(t('profileUpdated'));
    }
  };

  const equipped = user?.badges ? BADGES.filter((b) => user.badges[b.id]?.equipped) : [];
  const cover = coverColors(user?.cover);
  const unlockedCount = Object.keys(unlocks || {}).length;
  const isPublic = user?.aboutPublic !== false;

  const openLink = async (url) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (ok) await Linking.openURL(url);
      else showToast(t('linkInvalid'));
    } catch (e) {
      showToast(t('linkInvalid'));
    }
  };

  const onTogglePublic = (v) => {
    setAboutPublic(v);
    showToast(v ? t('aboutNowPublic') : t('aboutNowPrivate'));
  };

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: 148 }]}
    >
      {/* Cover */}
      <View style={styles.coverWrap}>
        {cover ? (
          <View style={styles.coverBands}>
            <View style={[styles.coverTop, { backgroundColor: cover[0] }]} />
            <View style={[styles.coverBottom, { backgroundColor: cover[1] }]} />
            <View style={styles.moon} />
          </View>
        ) : (
          <Image source={{ uri: user?.cover }} style={styles.coverImg} />
        )}
        <View style={styles.brandPill}>
          <Image source={PEEKABOO} style={styles.brandLogo} />
          <Text style={styles.brandText}>Golpoverse</Text>
        </View>
        <TouchableOpacity activeOpacity={0.85} style={styles.coverCam} onPress={() => setCoverPicker(true)}>
          <CameraIcon size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Avatar overlapping the cover */}
      <View style={styles.avatarRow}>
        <TouchableOpacity activeOpacity={0.85} onPress={pickPhoto} style={styles.avatarWrap}>
          {user?.photo ? (
            <Image source={{ uri: user.photo }} style={styles.avatarImg} />
          ) : (
            <Text style={styles.avatarText}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>
          )}
          <View style={styles.camera}><CameraIcon size={15} color="#FFFFFF" /></View>
        </TouchableOpacity>
      </View>

      <View style={styles.nameRow}>
        <Text style={styles.name}>{user?.name}</Text>
        {equipped.map((b) => (
          <BadgeIcon key={b.id} kind={b.kind} size={20} />
        ))}
      </View>
      <Text style={styles.handle}>@{user?.username} · {user?.address || 'Dhaka'}</Text>
      {user?.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
      {equipped.length > 0 ? (
        <View style={styles.badgeChips}>
          {equipped.map((b) => (
            <View key={b.id} style={[styles.badgeChip, { backgroundColor: theme.glass, borderColor: theme.rim }]}>
              <BadgeIcon kind={b.kind} size={16} />
              <Text style={[styles.badgeChipText, { color: theme.text }]}>{t(b.nameKey)}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Stats */}
      <View style={styles.stats}>
        <TouchableOpacity activeOpacity={0.85} style={styles.stat} onPress={() => navigation.navigate('Wallet')}>
          <Text style={styles.statNum}>{user?.coins ?? 250}</Text>
          <Text style={styles.statLabel}>Coins</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} style={styles.stat} onPress={() => navigation.navigate('Library')}>
          <Text style={styles.statNum}>{unlockedCount}</Text>
          <Text style={styles.statLabel}>Unlocked</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} style={styles.stat} onPress={() => showToast(t('comingSoon'))}>
          <Text style={styles.statNum}>{chaptersRead}</Text>
          <Text style={styles.statLabel}>Chapters read</Text>
        </TouchableOpacity>
      </View>

      {/* Menu rows */}
      <GlassCard style={{ marginTop: 14 }}>
        <TouchableOpacity activeOpacity={0.85} style={styles.row} onPress={() => navigation.navigate('Library')}>
          <View style={styles.rowIcon}><BookIcon size={19} color={theme.text} /></View>
          <Text style={styles.rowLabel}>{t('myLibrary')}</Text>
          <Text style={styles.rowRight}>{LIBRARY_STORIES.length} stories · {unlockedCount} unlocked</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.85} style={[styles.row, styles.rowLast]} onPress={() => showToast(t('comingSoon'))}>
          <View style={styles.rowIcon}><DownloadIcon size={19} color={theme.text} /></View>
          <Text style={styles.rowLabel}>{t('downloads')}</Text>
          <Text style={styles.rowRight}>{t('downloadsSub')}</Text>
        </TouchableOpacity>
      </GlassCard>

      {/* About visibility toggle */}
      <GlassCard style={{ marginTop: 14 }}>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{t('showAboutPublic')}</Text>
            <Text style={styles.toggleSub}>{isPublic ? t('aboutPublicSub') : t('aboutPrivateSub')}</Text>
          </View>
          <Switch value={isPublic} onValueChange={onTogglePublic} />
        </View>
      </GlassCard>

      {isPublic ? (
        <View>
          {/* About card */}
          <GlassCard style={{ marginTop: 14 }}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>{t('about')}</Text>
              <Text style={styles.publicBadge}>{t('publicBadge')}</Text>
            </View>
            <View style={styles.kv}>
              <Text style={styles.kvLabel}>{t('address')}</Text>
              <Text style={styles.kvValue}>{user?.address || 'Dhaka'}</Text>
            </View>
            <View style={styles.kv}>
              <Text style={styles.kvLabel}>{t('gender')}</Text>
              <Text style={styles.kvValue}>{user?.gender ? t(GENDER_KEYS[user.gender] || 'otherGender') : t('notSet')}</Text>
            </View>
          </GlassCard>

          {/* Social links at the very bottom */}
          <GlassCard style={{ marginTop: 14 }}>
            <Text style={styles.cardTitle}>{t('socialLinks')}</Text>
            {(user?.socials || []).length === 0 ? (
              <Text style={styles.meta}>{t('noSocials')}</Text>
            ) : (
              (user.socials || []).map((s, i) => (
                <TouchableOpacity key={`${s.url}-${i}`} activeOpacity={0.85} style={styles.socialRow} onPress={() => openLink(s.url)}>
                  <SocialIcon platform={s.platform} size={22} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.socialLabel}>{s.label || platformById(s.platform).label}</Text>
                    <Text style={styles.socialUrl} numberOfLines={1}>{socialDisplay(s.url)}</Text>
                  </View>
                  <ExternalLinkIcon size={17} color={theme.textMuted} />
                </TouchableOpacity>
              ))
            )}
          </GlassCard>
        </View>
      ) : (
        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.cardTitle}>{t('aboutPrivate')}</Text>
          <Text style={styles.meta}>{t('aboutPrivateNote')}</Text>
        </GlassCard>
      )}

      <View style={{ height: 108 }} />
      <CoverPicker visible={coverPicker} onClose={() => setCoverPicker(false)} />
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 148 },
  coverWrap: { height: 190, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: theme.rim },
  coverBands: { flex: 1 },
  coverTop: { height: '58%' },
  coverBottom: { flex: 1 },
  coverImg: { flex: 1 },
  moon: {
    position: 'absolute',
    top: 22,
    right: 26,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(233,229,201,0.9)',
  },
  brandPill: {
    position: 'absolute',
    left: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(13,43,26,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  brandLogo: { width: 20, height: 20, borderRadius: 5 },
  brandText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  coverCam: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRow: { alignItems: 'center', marginTop: -48 },
  avatarWrap: { width: 100, height: 100, borderRadius: 50, backgroundColor: theme.glassStrong, borderWidth: 2, borderColor: theme.bgDeep, alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: 96, height: 96, borderRadius: 48 },
  avatarText: { color: theme.text, fontSize: 40, fontWeight: '900' },
  camera: { position: 'absolute', right: 0, bottom: 2, width: 28, height: 28, borderRadius: 14, backgroundColor: theme.green, borderWidth: 1, borderColor: theme.rim, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12 },
  name: { color: theme.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  handle: { color: theme.textMuted, marginTop: 4, textAlign: 'center' },
  bio: { color: theme.text, marginTop: 8, textAlign: 'center', lineHeight: 20 },
  badgeChips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 10 },
  badgeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  badgeChipText: { fontWeight: '700', fontSize: 13 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  stat: { flex: 1, backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 18, padding: 14, alignItems: 'center' },
  statNum: { color: theme.text, fontSize: 22, fontWeight: '900' },
  statLabel: { color: theme.textMuted, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: theme.rim },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: { width: 22, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { color: theme.text, fontWeight: '700', flex: 1 },
  rowRight: { color: theme.textMuted },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleSub: { color: theme.textMuted, marginTop: 3, lineHeight: 18 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: theme.text, fontSize: 18, fontWeight: '800' },
  publicBadge: { color: '#0D2B1A', backgroundColor: 'rgba(216,185,104,0.92)', fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  kv: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.rim },
  kvLabel: { color: theme.textMuted, fontWeight: '700' },
  kvValue: { color: theme.text, fontWeight: '700' },
  meta: { color: theme.textMuted, marginTop: 8, lineHeight: 20 },
  socialRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.rim },
  socialLabel: { color: theme.text, fontWeight: '700' },
  socialUrl: { color: theme.textMuted, marginTop: 2, fontSize: 13 },
});

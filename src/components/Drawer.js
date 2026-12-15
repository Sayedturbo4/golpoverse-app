import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { navigate } from '../utils/navRef';
import { SettingsIcon, WalletIcon, HistoryIcon, BellIcon, CodeIcon, LogoutIcon, BadgeIcon } from './Icon';
import { BADGES } from '../data/badges';

// Hamburger drawer (Home): slides in from the left, 272px, scrim behind.
// Lightweight: plain Animated translateX + opacity with the native
// driver, no Reanimated, no blur, no big shadow — just a border.
// Rows match the demo: icon chip + title + subtitle. The Wallet row is
// "Wallet & gifts" (video bug f — it was mislabeled before).
const DRAWER_W = 272;
const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');

export default function Drawer() {
  const { user, drawerOpen, closeDrawer, logout, showToast, t, theme } = useApp();
  const insets = useSafeAreaInsets();
  const slide = useRef(new Animated.Value(-DRAWER_W)).current;
  const scrim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slide, { toValue: drawerOpen ? 0 : -DRAWER_W, duration: 260, useNativeDriver: true }),
      Animated.timing(scrim, { toValue: drawerOpen ? 1 : 0, duration: 260, useNativeDriver: true }),
    ]).start();
  }, [drawerOpen]);

  const go = (screen) => {
    closeDrawer();
    navigate(screen);
  };
  const soon = () => showToast(t('soon'));

  const equipped = user?.badges
    ? BADGES.filter((b) => user.badges[b.id]?.equipped)
    : [];

  return (
    <View style={styles.root} pointerEvents={drawerOpen ? 'auto' : 'none'}>
      <Animated.View style={[styles.scrim, { opacity: scrim }]}>
        <TouchableOpacity style={styles.scrimTouch} activeOpacity={1} onPress={closeDrawer} />
      </Animated.View>
      <Animated.View
        style={[
          styles.panel,
          {
            backgroundColor: theme.bgDeep,
            borderColor: theme.rim,
            paddingTop: insets.top + 14,
            transform: [{ translateX: slide }],
          },
        ]}
      >
        <View style={styles.header}>
          {user?.photo ? (
            <Image source={{ uri: user.photo }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarInitial, { backgroundColor: theme.green }]}>
              <Text style={styles.avatarLetter}>{(user?.name || 'G').trim().charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.headerText}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{user?.name || 'Sayed Hasan'}</Text>
              {equipped.map((b) => (
                <BadgeIcon key={b.id} kind={b.kind} size={16} />
              ))}
            </View>
            <Text style={[styles.handle, { color: theme.textMuted }]} numberOfLines={1}>
              @{user?.username || 'sayedhasan'} · {user?.address || 'Dhaka'}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.rim }]} />

        <DrawerRow icon={<SettingsIcon size={18} color="#FFFFFF" />} bg="#54655A" label={t('settings')} sub={t('settingsSub')} onPress={() => go('Settings')} theme={theme} />
        <DrawerRow icon={<WalletIcon size={18} color="#FFFFFF" />} bg="#5D946E" label={t('wallet')} sub={t('walletSub')} onPress={() => go('Wallet')} theme={theme} />
        <DrawerRow icon={<HistoryIcon size={18} color="#FFFFFF" />} bg="#7D8F6A" label={t('coinHistory')} sub={t('coinHistorySub')} onPress={() => go('CoinHistory')} theme={theme} />
        <DrawerRow icon={<BellIcon size={18} color="#FFFFFF" />} bg="#AD4A70" label={t('notifications')} sub={t('notificationsSub')} onPress={soon} theme={theme} />
        <DrawerRow icon={<CodeIcon size={18} color="#FFFFFF" />} bg="#357A68" label={t('developer')} sub={t('developerSub')} onPress={soon} theme={theme} />

        <View style={[styles.divider, { backgroundColor: theme.rim }]} />

        <DrawerRow
          icon={<LogoutIcon size={18} color="#FFB09C" />}
          bg="#8A5A4A"
          label={t('logout')}
          onPress={() => { closeDrawer(); logout(); showToast(t('loggedOut')); }}
          theme={theme}
          danger
        />

        <View style={styles.footer}>
          <Image source={PEEKABOO} style={styles.footerLogo} />
          <Text style={[styles.footerText, { color: theme.textMuted }]}>{t('version')}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

function DrawerRow({ icon, bg, label, sub, onPress, theme, danger }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.row}>
      <View style={[styles.iconChip, { backgroundColor: bg }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: danger ? theme.danger : theme.text }]}>{label}</Text>
        {sub ? <Text style={[styles.rowSub, { color: theme.textMuted }]}>{sub}</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, zIndex: 60 },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  scrimTouch: { flex: 1 },
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_W,
    borderRightWidth: 1,
    paddingHorizontal: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  avatarInitial: { alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { color: '#FFFFFF', fontSize: 24, fontWeight: '900' },
  headerText: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { fontSize: 17, fontWeight: '800' },
  handle: { fontSize: 13, marginTop: 2 },
  divider: { height: 1, marginVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 10, minHeight: 54 },
  iconChip: { width: 37, height: 37, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 15, fontWeight: '700' },
  rowSub: { fontSize: 11.5, fontWeight: '500', marginTop: 1 },
  footer: { position: 'absolute', left: 16, bottom: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerLogo: { width: 22, height: 22, borderRadius: 6 },
  footerText: { fontSize: 13, fontWeight: '700' },
});

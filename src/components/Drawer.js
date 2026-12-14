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
  const soon = () => showToast(t('comingSoon'));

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
              <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{user?.name || 'Golpo Reader'}</Text>
              {equipped.map((b) => (
                <BadgeIcon key={b.id} kind={b.kind} size={16} />
              ))}
            </View>
            <Text style={[styles.handle, { color: theme.textMuted }]} numberOfLines={1}>
              @{user?.username || 'golpo.reader'} · {user?.address || 'Dhaka'}
            </Text>
            {user?.badges?.verified?.equipped ? (
              <Text style={[styles.verified, { color: theme.gold }]}>✓ {t('verified')}</Text>
            ) : null}
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.rim }]} />

        <DrawerRow icon={<SettingsIcon size={21} color={theme.text} />} label={t('settings')} onPress={() => go('Settings')} theme={theme} />
        <DrawerRow icon={<WalletIcon size={21} color={theme.text} />} label={t('walletSub')} onPress={() => go('Wallet')} theme={theme} />
        <DrawerRow icon={<HistoryIcon size={21} color={theme.text} />} label={t('coinHistory')} onPress={() => go('CoinHistory')} theme={theme} />
        <DrawerRow icon={<BellIcon size={21} color={theme.text} />} label={t('notifications')} onPress={soon} theme={theme} />
        <DrawerRow icon={<CodeIcon size={21} color={theme.text} />} label={t('developer')} onPress={soon} theme={theme} />

        <View style={[styles.divider, { backgroundColor: theme.rim }]} />

        <DrawerRow
          icon={<LogoutIcon size={21} color={theme.danger} />}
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

function DrawerRow({ icon, label, onPress, theme, danger }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.row}>
      {icon}
      <Text style={[styles.rowLabel, { color: danger ? theme.danger : theme.text }]}>{label}</Text>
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
  verified: { fontSize: 12, fontWeight: '700', marginTop: 3 },
  divider: { height: 1, marginVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13 },
  rowLabel: { fontSize: 16, fontWeight: '700' },
  footer: { position: 'absolute', left: 16, bottom: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerLogo: { width: 22, height: 22, borderRadius: 6 },
  footerText: { fontSize: 13, fontWeight: '700' },
});

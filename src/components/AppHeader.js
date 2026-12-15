// Demo header: hamburger (35px circle) + Peekaboo logo + "Golpoverse"
// brand (14.5px bold) + coin pill (Buy) + theme toggle + avatar.
// Used on Home, Library and Premium — the demo's header().
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useApp } from '../context/AppContext';
import { MenuIcon, SunIcon, MoonIcon, LeafIcon, Coin } from './Icon';

const PEEKABOO = require('../../assets/golpoverse-option-2-peekaboo-2-app-icon-512.png');

export default function AppHeader({ navigation }) {
  const { user, t, theme, settings, openDrawer, toggleTheme } = useApp();
  // Header quick-switch icon follows the demo: sun = White,
  // leaf = Green (night green), moon = fully Dark.
  return (
    <View style={[styles.row, { paddingTop: 20 }]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={openDrawer}
        hitSlop={8}
        style={[styles.circle, { backgroundColor: theme.glass, borderColor: theme.rim }]}
        accessibilityLabel={t('menu')}
      >
        <MenuIcon size={18} color={theme.text} />
      </TouchableOpacity>
      <Image source={PEEKABOO} style={styles.logo} />
      <Text style={[styles.brand, { color: theme.text }]} numberOfLines={1}>Golpoverse</Text>
      <View style={{ flex: 1 }} />
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Main', { screen: 'Premium' })}
        style={[styles.coinPill, { backgroundColor: theme.glass, borderColor: theme.rim }]}
        accessibilityLabel={t('buyCoins')}
      >
        <Coin size={22} styleKey={settings.coinStyle} />
        <Text style={[styles.coins, { color: theme.text }]}>{user?.coins ?? 250}</Text>
        <View style={styles.buy}>
          <Text style={styles.buyText}>{t('buy')}</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={toggleTheme}
        hitSlop={8}
        style={[styles.circle, { backgroundColor: theme.glass, borderColor: theme.rim }]}
        accessibilityLabel={t('theme')}
      >
        {settings.appTheme === 'white'
          ? <SunIcon size={17} color="#7D8F6A" />
          : settings.appTheme === 'green'
            ? <LeafIcon size={17} color="#E8C476" />
            : <MoonIcon size={17} color="#E8C476" />}
      </TouchableOpacity>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Profile')}
        style={[styles.avatar, { borderColor: theme.rim }]}
        accessibilityLabel={t('profile')}
      >
        {user?.photo ? (
          <Image source={{ uri: user.photo }} style={styles.avatarImg} />
        ) : (
          <Text style={styles.avatarText}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  circle: {
    width: 35,
    height: 35,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 28, height: 28, borderRadius: 10 },
  brand: { fontWeight: '700', fontSize: 14.5, letterSpacing: -0.2 },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingLeft: 6,
    paddingRight: 5,
    paddingVertical: 4,
    minHeight: 38,
  },
  coins: { fontSize: 13.5, fontWeight: '600' },
  buy: {
    backgroundColor: '#C4DCBF',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  buyText: { color: '#2F4F38', fontWeight: '700', fontSize: 11.5 },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: 18,
    borderWidth: 2,
    backgroundColor: '#4BBD82',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: 31, height: 31, borderRadius: 16 },
  avatarText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});

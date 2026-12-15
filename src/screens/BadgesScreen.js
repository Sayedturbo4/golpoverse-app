import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { BADGES } from '../data/badges';
import { GlassCard } from '../components/Glass';
import { Coin, BadgeIcon } from '../components/Icon';

// Badges: buy with coins, wear beside your name. Buying auto-equips;
// tapping an owned badge toggles it on/off.
export default function BadgesScreen({ navigation }) {
  const { user, t, theme, settings, buyBadge, equipBadge, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  const onPress = (b) => {
    const cur = user?.badges?.[b.id];
    if (cur?.owned) {
      equipBadge(b.id);
      showToast(cur.equipped ? t('badgeOff') : t('badgeOn'));
    } else {
      const r = buyBadge(b.id);
      if (r.ok) showToast(`${t(b.nameKey)} ${t('badgeBought')}`);
      else if (r.reason === 'notEnough') showToast(t('notEnough'));
    }
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate('Settings')}>
        <Text style={styles.back}>‹ {t('commonBack')}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{t('badges')}</Text>
      <Text style={styles.sub}>{t('badgesSub')}</Text>

      <GlassCard style={styles.balance}>
        <Coin size={30} styleKey={settings.coinStyle} />
        <Text style={styles.balanceNum}>{user?.coins ?? 250}</Text>
        <Text style={styles.balanceLabel}>Coins</Text>
      </GlassCard>

      {BADGES.map((b) => {
        const cur = user?.badges?.[b.id] || { owned: false, equipped: false };
        return (
          <GlassCard key={b.id} style={{ marginTop: 12 }}>
            <View style={styles.row}>
              <BadgeIcon kind={b.kind} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={styles.badgeName}>{t(b.nameKey)}</Text>
                <Text style={styles.badgeSub}>{t(b.subKey)}</Text>
              </View>
              {cur.owned ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => onPress(b)}
                  style={[styles.action, cur.equipped ? styles.actionOn : styles.actionOff]}
                >
                  <Text style={[styles.actionText, cur.equipped && styles.actionTextOn]}>
                    {cur.equipped ? t('equipped') : t('equip')}
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity activeOpacity={0.85} onPress={() => onPress(b)} style={styles.buy}>
                  <Coin size={18} styleKey={settings.coinStyle} />
                  <Text style={styles.buyText}>{b.price}</Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        );
      })}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  back: { color: theme.pale, fontSize: 16, fontWeight: '700' },
  title: { color: theme.text, fontSize: 26, fontWeight: '900', marginTop: 10 },
  sub: { color: theme.textMuted, marginTop: 6, lineHeight: 20 },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  balanceNum: { color: theme.text, fontSize: 24, fontWeight: '900' },
  balanceLabel: { color: theme.textMuted, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badgeName: { color: theme.text, fontSize: 17, fontWeight: '800' },
  badgeSub: { color: theme.textMuted, marginTop: 3, lineHeight: 18 },
  buy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(216,185,104,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(216,185,104,0.55)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  buyText: { color: theme.gold, fontWeight: '800', fontSize: 15 },
  action: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  actionOff: { backgroundColor: theme.glass, borderColor: theme.rim },
  actionOn: { backgroundColor: theme.pillActive, borderColor: theme.rim },
  actionText: { color: theme.text, fontWeight: '800' },
  actionTextOn: { color: theme.text },
});

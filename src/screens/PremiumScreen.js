import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { COIN_PACKS } from '../data/coinPacks';
import { isKnownGiftUser, normalizeGiftQuery } from '../data/users';
import { GlassCard } from '../components/Glass';
import { CoinPackCard } from '../components/CoinPackCard';
import { Coin, HistoryIcon, ChevronRightIcon } from '../components/Icon';
import AppHeader from '../components/AppHeader';

// Premium — exact match with the fixed UI demo: header, hero (56px coin,
// "Buy Coins", "Balance: N Coins · 1 Coin = $0.01"), gift toggle with
// live receiver check, all 17 packs (POPULAR 501, BEST VALUE 10000),
// gold CTA that buys IMMEDIATELY with a toast (no confirmation sheet),
// pay note, "Purchase history" row → Coin History. NO Premium Books.
export default function PremiumScreen({ navigation }) {
  const { user, t, theme, settings, recordPurchase, recordGiftOut, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [giftOn, setGiftOn] = useState(false);
  const [giftQuery, setGiftQuery] = useState('');
  const [selected, setSelected] = useState(COIN_PACKS.find((p) => p.coins === 501) || COIN_PACKS[0]);

  const giftName = normalizeGiftQuery(giftQuery);
  const giftKnown = giftOn && giftName.length > 0 && isKnownGiftUser(giftQuery);
  const giftUnknown = giftOn && giftName.length > 0 && !giftKnown;

  const buyNow = () => {
    if (giftOn) {
      if (!giftKnown) { showToast(t('giftFirst')); return; }
      recordGiftOut(selected, { username: giftName });
      showToast(`${selected.coins.toLocaleString()} ${t('coinsWord')} ${t('gifted')} @${giftName}`);
      return;
    }
    recordPurchase(selected);
    showToast(`${selected.coins.toLocaleString()} ${t('coinsWord')} ${t('coinsAdded')}`);
  };

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}
    >
      <AppHeader navigation={navigation} />

      <View style={styles.hero}>
        <Coin size={56} styleKey={settings.coinStyle} />
        <Text style={styles.heroTitle}>{t('buyCoins')}</Text>
        <Text style={styles.heroSub}>
          {t('balance')}: <Text style={styles.heroCoins}>{user?.coins ?? 250}</Text> {t('coinsWord')} · 1 Coin = $0.01
        </Text>
      </View>

      <View style={styles.toggle}>
        <View style={{ flex: 1 }}>
          <Text style={styles.toggleTitle}>{t('gift')}</Text>
          <Text style={styles.toggleSub}>{giftOn ? t('giftRecv') : t('giftOwn')}</Text>
        </View>
        <Switch
          value={giftOn}
          onValueChange={(v) => { setGiftOn(v); setGiftQuery(''); }}
        />
      </View>

      {giftOn ? (
        <View style={styles.field}>
          <Text style={styles.label}>{t('receiver')}</Text>
          <TextInput
            style={styles.input}
            placeholder="@username"
            placeholderTextColor={theme.textMuted}
            value={giftQuery}
            onChangeText={setGiftQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {giftKnown ? (
            <Text style={[styles.hint, styles.hintOk]}>✓ @{giftName} — {t('giftFound')}</Text>
          ) : giftUnknown ? (
            <Text style={[styles.hint, styles.hintBad]}>{t('giftNotFound')}</Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.grid}>
        {COIN_PACKS.map((p) => (
          <CoinPackCard key={p.coins} pack={p} selected={selected?.coins === p.coins} onSelect={() => setSelected(p)} />
        ))}
      </View>

      <TouchableOpacity activeOpacity={0.85} onPress={buyNow} style={styles.cta}>
        <Text style={styles.ctaText}>
          {giftOn && giftKnown
            ? `${t('buy')} ${selected.coins.toLocaleString()} ${t('coinsWord')} · $${selected.price.toFixed(2)}`
            : `${t('buy')} ${selected.coins.toLocaleString()} ${t('coinsWord')} · $${selected.price.toFixed(2)}`}
        </Text>
      </TouchableOpacity>
      <Text style={styles.payNote}>{t('payNote')}</Text>

      <GlassCard style={{ marginTop: 16 }}>
        <TouchableOpacity activeOpacity={0.85} style={styles.historyRow} onPress={() => navigation.navigate('CoinHistory')}>
          <HistoryIcon size={20} color={theme.text} />
          <View style={{ flex: 1 }}>
            <Text style={styles.historyLabel}>{t('purchaseHistory')}</Text>
            <Text style={styles.historySub}>{t('coinHistorySub')}</Text>
          </View>
          <ChevronRightIcon size={20} color={theme.textMuted} />
        </TouchableOpacity>
      </GlassCard>
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  hero: { alignItems: 'center', marginTop: 22, marginBottom: 4 },
  heroTitle: { color: theme.text, fontSize: 23, fontWeight: '700', marginTop: 10 },
  heroSub: { color: theme.textMuted, fontSize: 13, fontWeight: '500', marginTop: 4 },
  heroCoins: { color: theme.gold, fontWeight: '700' },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    borderRadius: 19,
    padding: 14,
    marginTop: 16,
  },
  toggleTitle: { color: theme.text, fontSize: 14.5, fontWeight: '600' },
  toggleSub: { color: theme.textMuted, fontSize: 12, fontWeight: '500', marginTop: 2 },
  field: { marginTop: 14 },
  label: { color: theme.text, fontSize: 12.5, fontWeight: '600', marginLeft: 4, marginBottom: 7 },
  input: {
    backgroundColor: theme.glass,
    borderWidth: 1,
    borderColor: theme.rim,
    borderRadius: 16,
    padding: 13,
    color: theme.text,
    fontSize: 15,
  },
  hint: { fontSize: 12.5, fontWeight: '600', marginTop: 7, marginLeft: 4, minHeight: 16 },
  hintOk: { color: theme.success },
  hintBad: { color: theme.danger },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 8 },
  cta: {
    backgroundColor: '#C4DCBF',
    borderRadius: 17,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    paddingHorizontal: 16,
  },
  ctaText: { color: '#2F4F38', fontWeight: '800', fontSize: 16 },
  payNote: { textAlign: 'center', color: theme.textMuted, fontSize: 12, fontWeight: '500', marginTop: 12 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  historyLabel: { color: theme.text, fontWeight: '700', fontSize: 15 },
  historySub: { color: theme.textMuted, fontSize: 12, marginTop: 2 },
});

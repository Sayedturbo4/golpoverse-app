import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { GlassCard, GlassButton, PrimaryButton } from '../components/Glass';
import { Coin } from '../components/Icon';

// Wallet: balance hero, Buy Coins CTA, Coin history, purchase history
// (purchases only). Gifts and spends live in the full Coin History.
export default function WalletScreen({ navigation }) {
  const { user, t, theme, settings } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const purchases = (user?.transactions || []).filter((x) => x.kind === 'purchase');

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.goBack()}>
        <Text style={styles.back}>‹ {t('commonBack')}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{t('wallet')}</Text>

      <GlassCard style={styles.hero}>
        <Coin size={60} styleKey={settings.coinStyle} />
        <Text style={styles.balance}>{user?.coins ?? 250}</Text>
        <Text style={styles.balanceSub}>{t('walletBalance')} · 1 Coin = $0.01</Text>
        <PrimaryButton title={t('buyCoins')} onPress={() => navigation.navigate('Premium')} style={{ marginTop: 16, alignSelf: 'stretch' }} />
        <GlassButton title={t('coinHistory')} onPress={() => navigation.navigate('CoinHistory')} style={{ marginTop: 10, alignSelf: 'stretch' }} />
      </GlassCard>

      <Text style={styles.group}>{t('purchaseHistory')}</Text>
      {purchases.length === 0 ? (
        <GlassCard><Text style={styles.empty}>{t('noPurchases')}</Text></GlassCard>
      ) : (
        purchases.map((x) => (
          <GlassCard key={x.id} style={{ marginTop: 10 }}>
            <View style={styles.row}>
              <Coin size={26} styleKey={settings.coinStyle} />
              <View style={{ flex: 1 }}>
                <Text style={styles.txnLabel}>{x.label}</Text>
                <Text style={styles.txnMeta}>{x.meta} · {x.date}</Text>
              </View>
              <Text style={[styles.amount, styles.amountIn]}>+{x.coins}</Text>
            </View>
          </GlassCard>
        ))
      )}
      {purchases.length > 0 ? (
        <GlassButton title={t('viewFullHistory')} onPress={() => navigation.navigate('CoinHistory')} style={{ marginTop: 14 }} />
      ) : null}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  back: { color: theme.pale, fontSize: 16, fontWeight: '700' },
  title: { color: theme.text, fontSize: 26, fontWeight: '900', marginTop: 10 },
  hero: { alignItems: 'center', marginTop: 16 },
  balance: { color: theme.text, fontSize: 40, fontWeight: '900', marginTop: 10 },
  balanceSub: { color: theme.textMuted, marginTop: 4 },
  group: { color: theme.text, fontSize: 19, fontWeight: '800', marginTop: 22, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  txnLabel: { color: theme.text, fontSize: 15, fontWeight: '700' },
  txnMeta: { color: theme.textMuted, marginTop: 3, fontSize: 12, lineHeight: 16 },
  amount: { fontSize: 16, fontWeight: '900' },
  amountIn: { color: theme.success },
  empty: { color: theme.textMuted, textAlign: 'center' },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { GlassCard } from '../components/Glass';
import { Coin, GiftIcon, BookIcon } from '../components/Icon';

// Coin History: every coin movement with TRX/GFT id and date, filters
// All / Purchases / Gifts / Spent, and live totals.
const FILTERS = [
  { id: 'all', key: 'all' },
  { id: 'purchase', key: 'fPurchases' },
  { id: 'gift', key: 'fGifts' },
  { id: 'spent', key: 'fSpent' },
];

function txnIcon(kind, theme, styleKey) {
  if (kind === 'purchase') return <Coin size={26} styleKey={styleKey} />;
  if (kind === 'gift-in' || kind === 'gift-out') return <GiftIcon size={24} color={theme.text} />;
  return <BookIcon size={24} color={theme.text} />;
}

export default function CoinHistoryScreen({ navigation }) {
  const { user, t, theme, settings, txnTotals } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [filter, setFilter] = useState('all');
  const txns = user?.transactions || [];
  const totals = txnTotals();

  const shown = txns.filter((x) => {
    if (filter === 'all') return true;
    if (filter === 'gift') return x.kind === 'gift-in' || x.kind === 'gift-out';
    return x.kind === filter;
  });

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(172, insets.bottom + 152) }]}>
      <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate('Main', { screen: 'Home' })}>
        <Text style={styles.back}>‹ {t('commonBack')}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{t('coinHistory')}</Text>
      <Text style={styles.sub}>{t('coinHistorySub')}</Text>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>+{totals.bought}</Text>
          <Text style={styles.statLabel}>{t('boughtTotal')} · ${totals.boughtUsd.toFixed(2)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>−{totals.spent}</Text>
          <Text style={styles.statLabel}>{t('spentTotal')}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>+{totals.giftsIn}</Text>
          <Text style={styles.statLabel}>{t('giftInTotal')}</Text>
        </View>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.id}
            activeOpacity={0.85}
            style={[styles.chip, filter === f.id && styles.chipActive]}
            onPress={() => setFilter(f.id)}
          >
            <Text style={styles.chipText}>{t(f.key)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {shown.length === 0 ? (
        <GlassCard style={{ marginTop: 14 }}>
          <Text style={styles.empty}>{t('noTxns')}</Text>
        </GlassCard>
      ) : (
        shown.map((x) => (
          <GlassCard key={x.id} style={{ marginTop: 10 }}>
            <View style={styles.row}>
              {txnIcon(x.kind, theme, settings.coinStyle)}
              <View style={{ flex: 1 }}>
                <Text style={styles.txnLabel}>{x.label}</Text>
                <Text style={styles.txnMeta}>{x.meta} · {x.date}</Text>
              </View>
              <Text style={[styles.amount, x.coins >= 0 ? styles.amountIn : styles.amountOut]}>
                {x.coins >= 0 ? `+${x.coins}` : x.coins}
              </Text>
            </View>
          </GlassCard>
        ))
      )}
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 172 },
  back: { color: theme.pale, fontSize: 16, fontWeight: '700' },
  title: { color: theme.text, fontSize: 26, fontWeight: '900', marginTop: 10 },
  sub: { color: theme.textMuted, marginTop: 6, lineHeight: 20 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  stat: { flex: 1, backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 18, padding: 12, alignItems: 'center' },
  statNum: { color: theme.text, fontSize: 20, fontWeight: '900' },
  statLabel: { color: theme.textMuted, marginTop: 4, fontSize: 12, textAlign: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  chip: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8 },
  chipActive: { backgroundColor: theme.pillActive },
  chipText: { color: theme.text, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  txnLabel: { color: theme.text, fontSize: 15, fontWeight: '700' },
  txnMeta: { color: theme.textMuted, marginTop: 3, fontSize: 12, lineHeight: 16 },
  amount: { fontSize: 16, fontWeight: '900' },
  amountIn: { color: theme.success },
  amountOut: { color: theme.danger },
  empty: { color: theme.textMuted, textAlign: 'center' },
});

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';
import { Coin } from './Icon';
import { formatPrice } from '../data/coinPacks';

// Per-pack Buy card (demo pattern, build #11): every pack has its own
// Buy button — tap buys immediately, no selected-pack state, no
// bottom CTA. "G <coins> $price · Google Play" + Buy.
export function CoinPackCard({ pack, onBuy }) {
  const { t, theme, settings } = useApp();
  const tagBg = pack.tag === 'BEST VALUE' ? '#57C98A' : '#9DBF9C';
  const tagColor = pack.tag === 'BEST VALUE' ? '#06281A' : '#2F4F38';
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.glass, borderColor: theme.rim },
      ]}
    >
      {pack.tag ? (
        <View style={[styles.tag, { backgroundColor: tagBg }]}>
          <Text style={[styles.tagText, { color: tagColor }]}>{pack.tag}</Text>
        </View>
      ) : null}
      <View style={styles.row}>
        <Coin size={26} styleKey={settings.coinStyle} />
        <Text style={[styles.coins, { color: theme.text }]}>{pack.coins} Coins</Text>
      </View>
      <Text style={[styles.price, { color: theme.textMuted }]}>{formatPrice(pack.price)} · Google Play</Text>
      <TouchableOpacity activeOpacity={0.85} onPress={onBuy} style={styles.buyBtn}>
        <Text style={styles.buyText}>{t('buy')}</Text>
      </TouchableOpacity>
    </View>
  );
}

export default CoinPackCard;

const styles = StyleSheet.create({
  card: {
    // Fixed width basis: flex:1 inside a flexWrap:'wrap' row collapses
    // every card to min-content width (narrow vertical strips). Two cards
    // per row: 47% + 47% + margins = 100%.
    width: '47%',
    flexGrow: 0,
    flexShrink: 0,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  tag: {
    position: 'absolute',
    top: 10,
    right: 10,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: { color: '#0D2B1A', fontSize: 10, fontWeight: '900' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  coins: { fontSize: 16, fontWeight: '800' },
  price: { fontSize: 13, marginTop: 6 },
  buyBtn: {
    backgroundColor: '#C4DCBF',
    borderRadius: 999,
    height: 41,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 11,
  },
  buyText: { color: '#2F4F38', fontWeight: '700', fontSize: 13.5 },
});

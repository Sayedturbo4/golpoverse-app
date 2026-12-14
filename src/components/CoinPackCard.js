import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../utils/theme';
import { formatPrice } from '../data/coinPacks';
import { GoldCoin } from './Icon';

// Coin pack card with a glass Buy button beside the coins.
export function CoinPackCard({ pack, giftMode, onBuy }) {
  return (
    <View style={styles.card}>
      {pack.tag ? <Text style={styles.tag}>{pack.tag}</Text> : null}
      <View style={styles.coinsRow}><GoldCoin size={18} /><Text style={styles.coins}>{pack.coins} Coins</Text></View>
      <Text style={styles.price}>{formatPrice(pack.price)} · Google Play</Text>
      <TouchableOpacity style={styles.buy} activeOpacity={0.85} onPress={onBuy}>
        <Text style={styles.buyText}>{giftMode ? 'Gift' : 'Buy'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // Fixed width basis: flex:1 inside a flexWrap:'wrap' row collapses
    // every card to min-content width (narrow vertical strips). Two cards
    // per row: 47% + 47% + margins = 100%.
    width: '47%',
    flexGrow: 0,
    flexShrink: 0,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.rim,
    borderRadius: 20,
    padding: 14,
    margin: 5,
    minHeight: 132,
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(216,185,104,0.25)',
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 6,
  },
  coinsRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  coins: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  price: { color: COLORS.textMuted, fontSize: 13, marginTop: 4 },
  buy: {
    marginTop: 10,
    backgroundColor: 'rgba(216,185,104,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(216,185,104,0.55)',
    borderRadius: 999,
    paddingVertical: 8,
    alignItems: 'center',
  },
  buyText: { color: COLORS.gold, fontWeight: '800', fontSize: 14 },
});

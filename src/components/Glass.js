import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../utils/theme';

// Crystal-clear glass card: transparent fill, thin bright rim, soft shadow.
// No blur, no frost, no white fill, no shine.
export function GlassCard({ children, style, onPress }) {
  const Inner = <View style={[styles.card, style]}>{children}</View>;
  if (onPress) {
    return <TouchableOpacity activeOpacity={0.85} onPress={onPress}>{Inner}</TouchableOpacity>;
  }
  return Inner;
}

export function GlassButton({ title, onPress, style, textStyle, gold = false }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.btn, gold && styles.btnGold, style]}
    >
      <Text style={[styles.btnText, gold && styles.btnGoldText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function SectionTitle({ children }) {
  return <Text style={styles.section}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.rim,
    borderRadius: 22,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  btn: {
    backgroundColor: COLORS.glassStrong,
    borderWidth: 1,
    borderColor: COLORS.rim,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  btnGold: { backgroundColor: 'rgba(217,179,106,0.22)', borderColor: 'rgba(217,179,106,0.55)' },
  btnText: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
  btnGoldText: { color: COLORS.gold },
  section: { color: COLORS.text, fontSize: 19, fontWeight: '800', marginTop: 22, marginBottom: 10 },
});

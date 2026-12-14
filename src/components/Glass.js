import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';

// Crystal-clear glass card: transparent fill, thin bright rim, soft shadow.
// No blur, no frost, no white fill, no shine. Build #9: theme-aware and
// lightweight — shadows kept small (opacity 0.12, radius 6), touch
// feedback is immediate (activeOpacity 0.85, no press animation).
export function GlassCard({ children, style, onPress }) {
  const { theme } = useApp();
  const Inner = (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.glass, borderColor: theme.rim },
        style,
      ]}
    >
      {children}
    </View>
  );
  if (onPress) {
    return <TouchableOpacity activeOpacity={0.85} onPress={onPress}>{Inner}</TouchableOpacity>;
  }
  return Inner;
}

export function GlassButton({ title, onPress, style, textStyle, gold = false }) {
  const { theme } = useApp();
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.btn, { backgroundColor: theme.glassStrong, borderColor: theme.rim }, gold && styles.btnGold, style]}
    >
      <Text style={[styles.btnText, { color: theme.text }, gold && styles.btnGoldText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

// Deep-green primary CTA (demo Log in button): solid #17794b, bold white
// text, 55px tall, both themes. Solid fill — no gradient, no shadow.
export function PrimaryButton({ title, onPress, style, textStyle, disabled = false }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.primary, disabled && styles.primaryDisabled, style]}
    >
      <Text style={[styles.primaryText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function SectionTitle({ children }) {
  const { theme } = useApp();
  return <Text style={[styles.section, { color: theme.text }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  btn: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  btnGold: { backgroundColor: 'rgba(216,185,104,0.22)', borderColor: 'rgba(216,185,104,0.55)' },
  btnText: { fontWeight: '700', fontSize: 15 },
  btnGoldText: { color: '#D8BE7E' },
  primary: {
    backgroundColor: '#17794b',
    borderRadius: 17,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryDisabled: { opacity: 0.55 },
  primaryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 17 },
  section: { fontSize: 19, fontWeight: '800', marginTop: 22, marginBottom: 10 },
});

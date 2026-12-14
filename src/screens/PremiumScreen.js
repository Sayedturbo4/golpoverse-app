import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { COIN_PACKS } from '../data/coinPacks';
import { DEMO_STORIES } from '../data/stories';
import { searchUsers } from '../data/users';
import { COLORS } from '../utils/theme';
import { GlassCard, GlassButton } from '../components/Glass';
import { CoinPackCard } from '../components/CoinPackCard';
import { GoldCoin } from '../components/Icon';
import { buyCoins } from '../utils/billing';

// Premium: wallet card, all 17 coin packs with glass Buy beside every pack.
// Gift toggle ON: auto-search username with profile-picture preview, tap
// to select; gift purchase does NOT add to own balance. OFF: purchase adds
// to own account. No Check button. "No user found — check the spelling."
// Demo mode shows a realistic Google Play sheet; real billing is wired later.
export default function PremiumScreen({ navigation }) {
  const { user, addCoins, t } = useApp();
  const insets = useSafeAreaInsets();
  const [giftOn, setGiftOn] = useState(false);
  const [giftQuery, setGiftQuery] = useState('');
  const [giftTo, setGiftTo] = useState(null);
  const [sheet, setSheet] = useState(null); // pack being bought
  const [msg, setMsg] = useState('');

  const giftResults = giftOn ? searchUsers(giftQuery) : [];
  const giftNotFound = giftOn && giftQuery.trim().length >= 2 && giftResults.length === 0;

  const confirmBuy = async () => {
    if (!sheet) return;
    if (giftOn && !giftTo) { setMsg('Choose a friend to gift to, or turn Gift off.'); return; }
    const r = await buyCoins(sheet, { giftTo: giftOn ? giftTo : null });
    if (giftOn) {
      setMsg(`Gift sent! ${r.coins} Coins sent to @${giftTo.username}. TRX ${r.trxId}`);
    } else {
      addCoins(r.coins);
      setMsg(`${r.coins} Coins added to your account. TRX ${r.trxId}`);
    }
    setSheet(null);
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <Text style={styles.title}>{t('premTitle')}</Text>
      <Text style={styles.sub}>{t('premSub')}</Text>

      <GlassCard>
        <Text style={styles.walletLabel}>{t('premWallet')}</Text>
        <View style={styles.balanceRow}><GoldCoin size={26} /><Text style={styles.balance}>{user?.coins ?? 250} {t('premCoins')}</Text></View>
        <Text style={styles.meta}>{t('premCoinNote')}</Text>
        <Text style={styles.meta}>{t('premCoinRate')}</Text>
      </GlassCard>

      <View style={styles.giftRow}>
        <View><Text style={styles.giftTitle}>{t('premGift')}</Text><Text style={styles.meta}>{t('premGiftSub')}</Text></View>
        <Switch value={giftOn} onValueChange={(v) => { setGiftOn(v); setGiftTo(null); setGiftQuery(''); }} />
      </View>

      {giftOn ? (
        <GlassCard>
          <Text style={styles.giftTitle}>{t('premGiftTitle')}</Text>
          <Text style={styles.meta}>{t('premGiftHint')}</Text>
          <TextInput style={styles.input} placeholder="e.g. riya.reads" placeholderTextColor={COLORS.textMuted} value={giftQuery} onChangeText={(v) => { setGiftQuery(v); setGiftTo(null); }} autoCapitalize="none" />
          {giftResults.map((u) => (
            <TouchableOpacity key={u.username} style={styles.userRow} onPress={() => setGiftTo(u)}>
              <View style={styles.userAvatar}><Text style={styles.userAvatarText}>{u.name.charAt(0)}</Text></View>
              <View><Text style={styles.userName}>{u.name}{u.verified ? ' ✓' : ''}</Text><Text style={styles.meta}>@{u.username}</Text></View>
              {giftTo?.username === u.username ? <Text style={styles.selected}>✓ Selected</Text> : null}
            </TouchableOpacity>
          ))}
          {giftNotFound ? <Text style={styles.notFound}>No user found — check the spelling.</Text> : null}
          {giftTo ? <Text style={styles.selectedLine}>Gifting to @{giftTo.username} ({giftTo.name})</Text> : null}
        </GlassCard>
      ) : null}

      <Text style={styles.section}>{t('premPacks')}</Text>
      <View style={styles.grid}>
        {COIN_PACKS.map((p) => (
          <CoinPackCard key={p.coins} pack={p} giftMode={giftOn} onBuy={() => setSheet(p)} />
        ))}
      </View>
      {msg ? <Text style={styles.msg}>{msg}</Text> : null}

      <Text style={styles.section}>{t('premBooks')}</Text>
      {DEMO_STORIES.slice(0, 3).map((s) => (
        <GlassCard key={s.id} style={{ marginBottom: 10 }} onPress={() => navigation.navigate('StoryDetail', { story: s })}>
          <Text style={styles.bookTitle}>{s.title}</Text>
          <Text style={styles.meta}>{s.author} · ★ {s.rating} · {s.unlockCoins} Coins · {s.unlockDays} days · ${s.priceUsd} forever</Text>
          <GlassButton title={t('premUnlock')} gold style={{ marginTop: 10 }} onPress={() => navigation.navigate('StoryDetail', { story: s })} />
        </GlassCard>
      ))}
      <Text style={styles.meta}>{t('premBenefits')}</Text>

      <Modal visible={!!sheet} animationType="slide" transparent>
        <View style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Google Play</Text>
            <Text style={styles.meta}>Golpoverse · {sheet?.coins} Coins · ${sheet?.price.toFixed(2)}</Text>
            {giftOn && giftTo ? <Text style={styles.meta}>Gift to @{giftTo.username} ({giftTo.name})</Text> : <Text style={styles.meta}>This purchase goes to your own account.</Text>}
            <Text style={styles.demoNote}>Demo mode — real Google Play Billing is wired after Play Console registration. No real money is charged here.</Text>
            <GlassButton title={giftOn ? 'Send gift' : 'Buy now'} gold onPress={confirmBuy} />
            <GlassButton title="Cancel" style={{ marginTop: 10 }} onPress={() => setSheet(null)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  title: { color: COLORS.text, fontSize: 28, fontWeight: '900' },
  sub: { color: COLORS.textMuted, marginTop: 4 },
  walletLabel: { color: COLORS.textMuted, fontWeight: '700' },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 6 },
  balance: { color: COLORS.text, fontSize: 30, fontWeight: '900' },
  meta: { color: COLORS.textMuted, marginTop: 6, lineHeight: 19 },
  giftRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  giftTitle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  input: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.rim, borderRadius: 16, padding: 13, color: COLORS.text, marginTop: 12 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.rim },
  userAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.glassStrong, borderWidth: 1, borderColor: COLORS.rim, alignItems: 'center', justifyContent: 'center' },
  userAvatarText: { color: COLORS.text, fontWeight: '800', fontSize: 18 },
  userName: { color: COLORS.text, fontWeight: '700' },
  selected: { color: COLORS.success, fontWeight: '800', marginLeft: 'auto' },
  selectedLine: { color: COLORS.success, fontWeight: '700', marginTop: 10 },
  notFound: { color: COLORS.text, backgroundColor: 'rgba(232,160,160,0.25)', borderRadius: 12, padding: 12, marginTop: 12, fontWeight: '700' },
  section: { color: COLORS.text, fontSize: 19, fontWeight: '800', marginTop: 22, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  msg: { color: COLORS.gold, marginTop: 12, lineHeight: 20 },
  bookTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: COLORS.bgDeep, borderWidth: 1, borderColor: COLORS.rim, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20 },
  sheetTitle: { color: COLORS.text, fontSize: 19, fontWeight: '800' },
  demoNote: { color: COLORS.textMuted, marginVertical: 12, lineHeight: 19 },
});

import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { COIN_PACKS } from '../data/coinPacks';
import { DEMO_STORIES } from '../data/stories';
import { searchUsers } from '../data/users';
import { GlassCard, GlassButton, PrimaryButton } from '../components/Glass';
import { CoinPackCard } from '../components/CoinPackCard';
import { Coin, ChevronRightIcon } from '../components/Icon';
import { buyCoins } from '../utils/billing';

// Premium: wallet hero, gift toggle with receiver search, all 17 coin
// packs. Tap a pack to select it, then the gold CTA buys it — the
// demo's pattern (no per-card Buy button). Gift purchase does NOT add
// to your own balance and writes a gift-out record; a normal purchase
// adds the coins and writes a purchase record. Demo mode shows a
// realistic Google Play sheet; real billing is wired later.
// Build #9: theme-aware, Coin in the active style.
export default function PremiumScreen({ navigation }) {
  const { user, t, theme, settings, recordPurchase, recordGiftOut, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [giftOn, setGiftOn] = useState(false);
  const [giftQuery, setGiftQuery] = useState('');
  const [giftTo, setGiftTo] = useState(null);
  const [selected, setSelected] = useState(COIN_PACKS.find((p) => p.coins === 501) || COIN_PACKS[0]);
  const [sheet, setSheet] = useState(null); // pack being bought
  const [msg, setMsg] = useState('');

  const giftResults = giftOn ? searchUsers(giftQuery) : [];
  const giftNotFound = giftOn && giftQuery.trim().length >= 2 && giftResults.length === 0;

  const openSheet = () => {
    if (giftOn && !giftTo) { setMsg(t('giftFirst')); return; }
    setMsg('');
    setSheet(selected);
  };

  const confirmBuy = async () => {
    if (!sheet) return;
    const r = await buyCoins(sheet, { giftTo: giftOn ? giftTo : null });
    if (!r.ok) { setMsg('Something went wrong — try again.'); setSheet(null); return; }
    if (giftOn) {
      recordGiftOut(sheet, giftTo);
      setMsg(`Gift sent! ${r.coins} Coins sent to @${giftTo.username}.`);
      showToast(t('giftSent') || 'Gift sent!');
    } else {
      recordPurchase(sheet);
      setMsg(`${r.coins} Coins added to your account.`);
    }
    setSheet(null);
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: Math.max(120, insets.bottom + 100) }]}>
      <Text style={styles.title}>{t('premTitle')}</Text>
      <Text style={styles.sub}>{t('premSub')}</Text>

      <GlassCard style={styles.hero}>
        <Coin size={44} styleKey={settings.coinStyle} />
        <Text style={styles.balance}>{user?.coins ?? 250} {t('premCoins')}</Text>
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
          <TextInput style={styles.input} placeholder="e.g. riya.reads" placeholderTextColor={theme.textMuted} value={giftQuery} onChangeText={(v) => { setGiftQuery(v); setGiftTo(null); }} autoCapitalize="none" />
          {giftResults.map((u) => (
            <TouchableOpacity key={u.username} activeOpacity={0.85} style={styles.userRow} onPress={() => setGiftTo(u)}>
              <View style={styles.userAvatar}><Text style={styles.userAvatarText}>{u.name.charAt(0)}</Text></View>
              <View><Text style={styles.userName}>{u.name}{u.verified ? ' ✓' : ''}</Text><Text style={styles.meta}>@{u.username}</Text></View>
              {giftTo?.username === u.username ? <Text style={styles.selected}>✓ Selected</Text> : null}
            </TouchableOpacity>
          ))}
          {giftNotFound ? <Text style={styles.notFound}>{t('giftNotFound')}</Text> : null}
          {giftTo ? <Text style={styles.selectedLine}>{t('giftFound')} @{giftTo.username} ({giftTo.name})</Text> : null}
        </GlassCard>
      ) : null}

      <Text style={styles.section}>{t('premPacks')}</Text>
      <View style={styles.grid}>
        {COIN_PACKS.map((p) => (
          <CoinPackCard key={p.coins} pack={p} selected={selected?.coins === p.coins} onSelect={() => setSelected(p)} />
        ))}
      </View>

      <TouchableOpacity activeOpacity={0.85} onPress={openSheet} style={styles.cta}>
        <Text style={styles.ctaText}>
          {giftOn && giftTo
            ? `Send ${selected.coins} Coins to @${giftTo.username}`
            : `Buy ${selected.coins} Coins · $${selected.price.toFixed(2)}`}
        </Text>
      </TouchableOpacity>
      {msg ? <Text style={styles.msg}>{msg}</Text> : null}

      <GlassCard style={{ marginTop: 16 }}>
        <TouchableOpacity activeOpacity={0.85} style={styles.historyRow} onPress={() => navigation.navigate('Wallet')}>
          <Text style={styles.historyLabel}>{t('purchaseHistory')}</Text>
          <ChevronRightIcon size={20} color={theme.textMuted} />
        </TouchableOpacity>
      </GlassCard>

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
            <PrimaryButton title={giftOn ? 'Send gift' : 'Buy now'} onPress={confirmBuy} />
            <GlassButton title="Cancel" style={{ marginTop: 10 }} onPress={() => setSheet(null)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const makeStyles = (theme) => StyleSheet.create({
  wrap: { flex: 1, backgroundColor: 'transparent' },
  content: { padding: 18, paddingBottom: 120 },
  title: { color: theme.text, fontSize: 28, fontWeight: '900' },
  sub: { color: theme.textMuted, marginTop: 4 },
  hero: { alignItems: 'center', marginTop: 14 },
  balance: { color: theme.text, fontSize: 30, fontWeight: '900', marginTop: 8 },
  meta: { color: theme.textMuted, marginTop: 6, lineHeight: 19 },
  giftRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  giftTitle: { color: theme.text, fontSize: 17, fontWeight: '800' },
  input: { backgroundColor: theme.glass, borderWidth: 1, borderColor: theme.rim, borderRadius: 16, padding: 13, color: theme.text, marginTop: 12 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.rim },
  userAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: theme.glassStrong, borderWidth: 1, borderColor: theme.rim, alignItems: 'center', justifyContent: 'center' },
  userAvatarText: { color: theme.text, fontWeight: '800', fontSize: 18 },
  userName: { color: theme.text, fontWeight: '700' },
  selected: { color: theme.success, fontWeight: '800', marginLeft: 'auto' },
  selectedLine: { color: theme.success, fontWeight: '700', marginTop: 10 },
  notFound: { color: theme.text, backgroundColor: 'rgba(232,160,160,0.25)', borderRadius: 12, padding: 12, marginTop: 12, fontWeight: '700' },
  section: { color: theme.text, fontSize: 19, fontWeight: '800', marginTop: 22, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cta: {
    backgroundColor: '#D8BE7E',
    borderRadius: 17,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    paddingHorizontal: 16,
  },
  ctaText: { color: '#0D2B1A', fontWeight: '800', fontSize: 17 },
  msg: { color: theme.gold, marginTop: 12, lineHeight: 20 },
  historyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  historyLabel: { color: theme.text, fontWeight: '700', fontSize: 16 },
  bookTitle: { color: theme.text, fontSize: 16, fontWeight: '700' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: theme.bgDeep, borderWidth: 1, borderColor: theme.rim, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20 },
  sheetTitle: { color: theme.text, fontSize: 19, fontWeight: '800' },
  demoNote: { color: theme.textMuted, marginVertical: 12, lineHeight: 19 },
});

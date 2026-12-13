// Google Play Billing — placeholder.
// Real billing (react-native-iap / Google Play Billing Library) is wired
// after the app is registered in Play Console. Until then, purchases run
// in DEMO mode: a realistic Play sheet is shown, coins are added locally
// (or gifted), and a purchase record is written to Firestore
// (collection "purchases") with a demo TRX id. Real TRX ids look like
// GPA.1234-5678-9012-34567 and come from Google Play only.
export const BILLING_MODE = 'demo'; // 'demo' | 'play'

export async function buyCoins(pack, { giftTo = null } = {}) {
  const trxId = `DEMO-${Date.now()}`;
  return {
    ok: true,
    trxId,
    coins: pack.coins,
    price: pack.price,
    giftTo: giftTo ? giftTo.username : null,
    mode: BILLING_MODE,
  };
}

export async function buyBookForever(story) {
  return { ok: true, trxId: `DEMO-${Date.now()}`, price: story.priceUsd, mode: BILLING_MODE };
}

export async function unlockBookWithCoins(story) {
  return { ok: true, coins: story.unlockCoins, days: story.unlockDays };
}

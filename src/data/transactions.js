// Coin History seed — matches the final demo exactly (sums to 250 coins).
// These seed dates are demo data, not real transactions; new purchases,
// gifts, unlocks and badge buys append with real timestamps via addTxn
// in AppContext. Labels match the demo's txnRow: unlock rows show the
// story title, gift rows show "@user", purchase rows show the pack.
export const SEED_TXNS = [
  { id: 'tx-seed-1', kind: 'spent', label: 'চাঁদের আলোয় শেষ ট্রেন', coins: -50, date: '13 Dec 2026 · 10:24 PM', meta: 'Story unlocked · 7 days' },
  { id: 'tx-seed-2', kind: 'gift-in', label: 'Gift received from @golpo.reader', coins: 100, date: '12 Dec 2026 · 8:05 PM', meta: 'GFT-8841207' },
  { id: 'tx-seed-3', kind: 'purchase', label: '501 Coins · Coin pack bought', coins: 501, date: '12 Dec 2026 · 7:58 PM', meta: '$5.01 · Google Play · TRX GPA.3312-8841-2207-45196' },
  { id: 'tx-seed-4', kind: 'gift-out', label: 'Gift sent to @rahat', coins: -61, date: '10 Dec 2026 · 9:17 PM', meta: 'GFT-7710934' },
  { id: 'tx-seed-5', kind: 'spent', label: 'নদীর ধারে ছোট্ট বাড়ি', coins: -40, date: '5 Dec 2026 · 11:02 PM', meta: 'Story unlocked · 7 days' },
  { id: 'tx-seed-6', kind: 'spent', label: 'Premium reader · Badge bought', coins: -300, date: '3 Dec 2026 · 6:44 PM', meta: 'Badge · 300 Coins' },
  { id: 'tx-seed-7', kind: 'purchase', label: '100 Coins · Coin pack bought', coins: 100, date: '1 Dec 2026 · 4:31 PM', meta: '$1.00 · Google Play · TRX GPA.7710-3358-9012-66420' },
];

export function txnTotals(txns) {
  let bought = 0;
  let boughtUsd = 0;
  let spent = 0;
  let giftsIn = 0;
  for (const t of txns) {
    if (t.kind === 'purchase') {
      bought += t.coins;
      const m = /\$([0-9.]+)/.exec(t.meta || '');
      if (m) boughtUsd += parseFloat(m[1]);
    } else if (t.kind === 'spent') {
      spent += -t.coins;
    } else if (t.kind === 'gift-in') {
      giftsIn += t.coins;
    }
  }
  return { bought, boughtUsd, spent, giftsIn };
}

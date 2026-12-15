// 1 Coin = $0.01 — all 17 packs, exactly as approved.
// Prices are in USD. Google Play Billing is still demo mode: purchases
// add coins locally and write a Coin History record (see AppContext).
// Real billing is wired after Play Console registration.
export const COIN_RATE_USD = 0.01;

export const COIN_PACKS = [
  { coins: 51, price: 0.51 },
  { coins: 100, price: 1.0 },
  { coins: 101, price: 1.01 },
  { coins: 130, price: 1.3 },
  { coins: 200, price: 2.0 },
  { coins: 201, price: 2.01 },
  { coins: 270, price: 2.7 },
  { coins: 301, price: 3.01 },
  { coins: 303, price: 3.03 },
  { coins: 401, price: 4.01 },
  { coins: 501, price: 5.01, tag: 'POPULAR' },
  { coins: 650, price: 6.5 },
  { coins: 801, price: 8.01 },
  { coins: 1001, price: 10.01 },
  { coins: 1300, price: 13.0 },
  { coins: 5001, price: 50.01 },
  { coins: 10000, price: 99.01, tag: 'BEST VALUE' },
];

export function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

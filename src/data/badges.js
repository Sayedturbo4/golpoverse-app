// Coin-buyable badges (final demo). Prices in coins.
export const BADGES = [
  { id: 'verified', nameKey: 'verified', subKey: 'verifiedSub', price: 200, color: '#3B82F6', kind: 'check' },
  { id: 'premium', nameKey: 'premiumReader', subKey: 'premiumSub', price: 300, color: '#D8BE7E', kind: 'crown' },
  { id: 'bookworm', nameKey: 'bookworm', subKey: 'bookwormSub', price: 120, color: '#EC4899', kind: 'book' },
  { id: 'early', nameKey: 'earlyReader', subKey: 'earlySub', price: 180, color: '#F97316', kind: 'sun' },
];

export const DEFAULT_BADGES = {
  verified: { owned: false, equipped: false },
  premium: { owned: true, equipped: true },
  bookworm: { owned: false, equipped: false },
  early: { owned: false, equipped: false },
};

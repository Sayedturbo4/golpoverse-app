export function formatCoins(n) {
  return `${n} Coins`;
}
export function formatPriceUsd(p) {
  return `$${Number(p).toFixed(2)}`;
}
export function daysLeftText(unlockedUntil) {
  if (!unlockedUntil) return '';
  const days = Math.max(0, Math.ceil((unlockedUntil - Date.now()) / 86400000));
  return days === 0 ? 'Expires today' : `${days} day${days === 1 ? '' : 's'} left`;
}
export function isUnlocked(unlocks, storyId) {
  const u = unlocks[storyId];
  if (!u) return false;
  if (u.forever) return true;
  return u.until && u.until > Date.now();
}

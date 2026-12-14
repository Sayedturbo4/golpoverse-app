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

// "13 Dec 2026 · 10:24 PM" — Coin History timestamps.
export function nowStamp(d = new Date()) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let h = d.getHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} · ${h}:${m} ${ampm}`;
}

// Demo-mode transaction ids. Real billing returns a real Google Play
// order id (GPA.…); until real billing is wired these are clearly demo ids.
export function demoTrxId() {
  const seg = () => String(Math.floor(1000 + Math.random() * 9000));
  return `GPA.${seg()}-${seg()}-${seg()}-${seg()}${Math.floor(Math.random() * 10)}`;
}
export function demoGiftId() {
  return `GFT-${Math.floor(1000000 + Math.random() * 9000000)}`;
}

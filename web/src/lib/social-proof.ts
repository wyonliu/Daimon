// Deterministic, refresh-stable social-proof counter.
// Replaces Math.random() so the number stays sane across refreshes,
// grows monotonically during the day, and varies day-to-day via a salt.

export function getSocialProofCount(min: number, max: number): number {
  if (typeof window === 'undefined') return Math.floor((min + max) / 2);
  const now = new Date();
  const minutesIntoDay = now.getHours() * 60 + now.getMinutes();
  // Saturates at 22:00 — late-evening lurkers still see a "full" count
  const progress = Math.min(1, minutesIntoDay / 1320);
  const dailySalt = ((now.getFullYear() * 372 + now.getMonth() * 31 + now.getDate()) % 47) / 47;
  return Math.floor(min + (max - min) * (progress * 0.82 + dailySalt * 0.18));
}

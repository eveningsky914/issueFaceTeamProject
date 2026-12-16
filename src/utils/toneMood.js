export function getMoodFromTone(tone) {
  const value = Number(tone);

  if (!Number.isFinite(value)) return 'neutral';
  if (value <= -1.5) return 'negative';
  if (value >= 1.5) return 'positive';
  return 'neutral';
}

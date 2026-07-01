export function formatDistance(kilometers: number): string {
  if (kilometers < 1) {
    return Math.round(kilometers * 1000) + " m";
  }
  return kilometers.toFixed(1) + " km";
}

export function walkingMinutes(kilometers: number): number {
  return Math.max(1, Math.round((kilometers / 4.5) * 60));
}

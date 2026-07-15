export function formatDistance(distanceMeters: number): string {
  if (distanceMeters < 1_000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1_000).toFixed(1)} km`;
}

export function formatWalkingDuration(distanceMeters: number): string {
  return `${Math.max(1, Math.round((distanceMeters / 4_500) * 60))} min`;
}

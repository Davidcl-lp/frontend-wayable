export function formatDistance(distanceMeters: number): string {
  if (distanceMeters < 1_000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1_000).toFixed(1)} km`;
}

export function formatWalkingDuration(distanceMeters: number): string {
  return `${Math.max(1, Math.round((distanceMeters / 4_500) * 60))} min`;
}

export function formatDuration(estimatedDurationSeconds: number): string {
  return formatMinutes(Math.max(1, Math.round(estimatedDurationSeconds / 60)));
}

function formatMinutes(estimatedMinutes: number): string {
  if (estimatedMinutes < 60) return `${estimatedMinutes} min`;
  const hours = Math.floor(estimatedMinutes / 60);
  const minutes = estimatedMinutes % 60;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

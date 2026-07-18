export function getSafeReturnPath(candidate: string | null, fallback: string): string {
  if (candidate === null || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }

  return candidate.includes("\\") ? fallback : candidate;
}

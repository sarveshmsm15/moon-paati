export function getAssetPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/moon-paati")) {
    return `/moon-paati${normalized}`;
  }
  return normalized;
}

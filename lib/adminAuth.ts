/** Basic-auth check for /admin. The admin area is off unless ADMIN_USER and ADMIN_PASSWORD are set. */

export function adminEnabled(): boolean {
  return Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD);
}

function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export function isAuthorized(header: string | null): boolean {
  if (!adminEnabled() || !header?.startsWith('Basic ')) return false;
  let decoded = '';
  try {
    decoded = atob(header.slice(6));
  } catch {
    return false;
  }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  const ok1 = safeEqual(decoded.slice(0, i), process.env.ADMIN_USER!);
  const ok2 = safeEqual(decoded.slice(i + 1), process.env.ADMIN_PASSWORD!);
  return ok1 && ok2;
}

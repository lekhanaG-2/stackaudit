const windowMs = 10 * 60 * 1000;
const maxRequests = 6;
const ipStore = new Map<string, number[]>();

export function isRateLimited(ip: string) {
  const now = Date.now();
  const timestamps = ipStore.get(ip) ?? [];
  const recent = timestamps.filter((ts) => now - ts < windowMs);
  recent.push(now);
  ipStore.set(ip, recent);
  return recent.length > maxRequests;
}

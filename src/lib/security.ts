const rateLimitStore = new Map<string, number[]>();

export function checkRateLimit(
  identifier: string,
  bucket: string,
  maxRequests = 15,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const key = `${bucket}:${identifier}`;
  const now = Date.now();
  const timestamps = (rateLimitStore.get(key) || []).filter(
    (ts) => now - ts < windowMs
  );

  if (timestamps.length >= maxRequests) {
    rateLimitStore.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);

  // Prevent unbounded memory growth across long-running Fluid Compute instances
  if (rateLimitStore.size > 2000) {
    const firstKey = rateLimitStore.keys().next().value;
    if (firstKey) rateLimitStore.delete(firstKey);
  }

  return { allowed: true, remaining: maxRequests - timestamps.length };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

export function sanitizeText(input: unknown, maxLength = 1000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>?/gm, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true; // Non-browser or same-origin SSR calls
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function isHoneypotTriggered(body: Record<string, unknown>): boolean {
  const hp = body._hp || body.website_url || body.company_website;
  return typeof hp === "string" && hp.trim().length > 0;
}

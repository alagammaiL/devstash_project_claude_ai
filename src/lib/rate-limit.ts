import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import "server-only";

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
}

type RateLimitWindow = "15 m" | "1 h";

const limiters = new Map<string, Ratelimit>();

function getLimiter(
  name: string,
  limit: number,
  window: RateLimitWindow,
): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return null;
  }

  const key = `${name}:${limit}:${window}`;
  const existing = limiters.get(key);
  if (existing) {
    return existing;
  }

  const limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(limit, window),
    analytics: false,
    prefix: `devstash:ratelimit:${name}`,
  });
  limiters.set(key, limiter);
  return limiter;
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function checkRateLimit(
  request: Request,
  name: string,
  identifier: string,
  limit: number,
  window: RateLimitWindow,
): Promise<RateLimitResult> {
  const limiter = getLimiter(name, limit, window);
  if (!limiter) {
    return { success: true, remaining: limit, reset: 0 };
  }

  try {
    const ip = getClientIp(request);
    const key = identifier
      ? `${ip}:${identifier.trim().toLowerCase()}`
      : ip;
    const result = await limiter.limit(key);

    return {
      success: result.success,
      remaining: result.remaining,
      reset: result.reset,
    };
  } catch (error) {
    console.error(
      "Rate limiter unavailable; allowing request:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { success: true, remaining: limit, reset: 0 };
  }
}

export function getRetryAfterSeconds(reset: number): number {
  if (!reset) {
    return 60;
  }

  return Math.max(1, Math.ceil((reset - Date.now()) / 1000));
}

export function rateLimitResponse(
  result: RateLimitResult,
  authResponseUrl?: string,
): Response {
  const retryAfter = getRetryAfterSeconds(result.reset);
  const retryMinutes = Math.max(1, Math.ceil(retryAfter / 60));

  return Response.json(
    {
      success: false,
      error: `Too many attempts. Please try again in ${retryMinutes} minute${retryMinutes === 1 ? "" : "s"}.`,
      ...(authResponseUrl ? { url: authResponseUrl } : {}),
    },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    },
  );
}

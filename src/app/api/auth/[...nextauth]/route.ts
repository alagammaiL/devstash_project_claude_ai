import type { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const url = new URL(request.url);
  if (url.pathname.endsWith("/api/auth/callback/credentials")) {
    const form = await request.clone().text();
    const params = new URLSearchParams(form);
    const email = params.get("email")?.trim().toLowerCase();

    const loginRateLimit = await checkRateLimit(
      request,
      "login",
      email ?? "",
      5,
      "15 m",
    );
    if (!loginRateLimit.success) {
      const authResponseUrl = new URL("/sign-in", request.url);
      authResponseUrl.searchParams.set("error", "RateLimitExceeded");
      return rateLimitResponse(loginRateLimit, authResponseUrl.toString());
    }
  }

  return handlers.POST(request);
}

export const GET = handlers.GET;

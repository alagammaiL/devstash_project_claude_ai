import { passwordResetSchema } from "@/lib/auth-validation";
import { resetPassword } from "@/lib/password-reset";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ipRateLimit = await checkRateLimit(
    request,
    "reset-password",
    "",
    5,
    "15 m",
  );
  if (!ipRateLimit.success) {
    return rateLimitResponse(ipRateLimit);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { success: false, error: "Request body must be valid JSON." },
        { status: 400 },
      );
    }

    throw error;
  }

  const parsedBody = passwordResetSchema.safeParse(body);
  if (!parsedBody.success) {
    return Response.json(
      {
        success: false,
        error:
          parsedBody.error.issues[0]?.message ??
          "This reset link is invalid or expired.",
      },
      { status: 400 },
    );
  }

  const reset = await resetPassword(
    parsedBody.data.token,
    parsedBody.data.password,
  );
  if (!reset) {
    return Response.json(
      { success: false, error: "This reset link is invalid or expired." },
      { status: 400 },
    );
  }

  return Response.json({ success: true });
}

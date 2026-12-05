import { after } from "next/server";
import { isEmailSendEnabled } from "@/lib/email-verification";
import { passwordResetRequestSchema } from "@/lib/auth-validation";
import { sendPasswordResetEmail } from "@/lib/password-reset";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ipRateLimit = await checkRateLimit(
    request,
    "forgot-password",
    "",
    3,
    "1 h",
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

  const parsedBody = passwordResetRequestSchema.safeParse(body);
  if (!parsedBody.success) {
    return Response.json(
      {
        success: false,
        error:
          parsedBody.error.issues[0]?.message ?? "Enter a valid email address.",
      },
      { status: 400 },
    );
  }

  if (!isEmailSendEnabled()) {
    return Response.json(
      {
        success: false,
        error: "Password reset emails are temporarily unavailable.",
      },
      { status: 503 },
    );
  }

  after(async () => {
    try {
      await sendPasswordResetEmail(parsedBody.data.email);
    } catch (error) {
      console.error(
        "Failed to send password reset email:",
        error instanceof Error ? error.message : "Unknown error",
      );
    }
  });

  return Response.json({
    success: true,
    message:
      "If an account with that address exists, a password reset link will be sent.",
  });
}

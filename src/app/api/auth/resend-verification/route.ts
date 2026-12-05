import {
  isEmailSendEnabled,
  sendVerificationEmail,
} from "@/lib/email-verification";
import { prisma } from "@/lib/prisma";
import { resendVerificationEmailSchema } from "@/lib/auth-validation";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: Request) {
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

  const parsedBody = resendVerificationEmailSchema.safeParse(body);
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

  const resendRateLimit = await checkRateLimit(
    request,
    "resend-verification",
    parsedBody.data.email,
    3,
    "15 m",
  );
  if (!resendRateLimit.success) {
    return rateLimitResponse(resendRateLimit);
  }

  if (!isEmailSendEnabled()) {
    return Response.json({
      success: true,
      message: "Email verification is disabled.",
    });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsedBody.data.email },
    select: { email: true, emailVerified: true, name: true },
  });

  if (user && !user.emailVerified) {
    try {
      await sendVerificationEmail(user.email, user.name);
    } catch (error) {
      console.error(
        "Failed to resend account verification email:",
        error instanceof Error ? error.message : "Unknown error",
      );
      return Response.json(
        {
          success: false,
          error: "The verification email could not be sent. Please try again later.",
        },
        { status: 503 },
      );
    }
  }

  return Response.json({
    success: true,
    message:
      "If an account with that address needs verification, an email will be sent.",
  });
}

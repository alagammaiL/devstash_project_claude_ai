import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import {
  isEmailSendEnabled,
  sendVerificationEmail,
} from "@/lib/email-verification";
import { prisma } from "@/lib/prisma";
import { registrationSchema } from "@/lib/auth-validation";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const PASSWORD_HASH_ROUNDS = 12;

export async function POST(request: Request) {
  const parsedIpRateLimit = await checkRateLimit(
    request,
    "register",
    "",
    3,
    "1 h",
  );
  if (!parsedIpRateLimit.success) {
    return rateLimitResponse(parsedIpRateLimit);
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

  const parsedBody = registrationSchema.safeParse(body);
  if (!parsedBody.success) {
    return Response.json(
      {
        success: false,
        error: parsedBody.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const { name, email, password } = parsedBody.data;
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    return Response.json(
      { success: false, error: "An account with this email already exists." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
  const emailSendEnabled = isEmailSendEnabled();

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        emailVerified: emailSendEnabled ? null : new Date(),
      },
      select: { id: true, name: true, email: true },
    });

    if (emailSendEnabled) {
      try {
        await sendVerificationEmail(user.email, user.name);
      } catch (error) {
        console.error(
          "Failed to send account verification email:",
          error instanceof Error ? error.message : "Unknown error",
        );
        return Response.json(
          {
            success: false,
            error:
              "Your account was created, but the verification email could not be sent. Please try again later.",
          },
          { status: 503 },
        );
      }

      return Response.json(
        {
          success: true,
          message: "Check your email to verify your account.",
          emailVerificationRequired: true,
        },
        { status: 201 },
      );
    }

    return Response.json(
      {
        success: true,
        message: "Account created. You can sign in now.",
        emailVerificationRequired: false,
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return Response.json(
        { success: false, error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    throw error;
  }
}

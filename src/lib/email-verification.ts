import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_EMAILS_URL = "https://api.resend.com/emails";

export function isEmailSendEnabled() {
  const value = process.env.IS_EMAIL_SEND?.trim().toLowerCase();

  if (!value) {
    return true;
  }

  return ["true", "1", "yes", "on"].includes(value);
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getApplicationUrl() {
  const configuredUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;
  if (configuredUrl) {
    return new URL(configuredUrl);
  }

  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }

  if (process.env.NODE_ENV !== "production") {
    return new URL("http://localhost:3000");
  }

  throw new Error("AUTH_URL must be set to send verification emails.");
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character] ?? character;
  });
}

async function deliverVerificationEmail(
  email: string,
  name: string | null,
  token: string,
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY must be configured to send verification emails.");
  }
  if (!from) {
    throw new Error("RESEND_FROM_EMAIL must be configured to send verification emails.");
  }

  const verificationUrl = new URL("/verify-email", getApplicationUrl());
  verificationUrl.searchParams.set("token", token);
  const greeting = name ? `Hi ${name},` : "Hello,";
  const safeGreeting = escapeHtml(greeting);

  const response = await fetch(RESEND_EMAILS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Verify your DevStash email",
      html: `<p>${safeGreeting}</p><p>Please verify your email address to finish setting up your DevStash account.</p><p><a href="${verificationUrl.toString()}">Verify email address</a></p><p>This link expires in 24 hours. If you did not create an account, you can ignore this email.</p>`,
      text: `${greeting}\n\nPlease verify your email address to finish setting up your DevStash account:\n${verificationUrl.toString()}\n\nThis link expires in 24 hours. If you did not create an account, you can ignore this email.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected the verification email request (${response.status}).`);
  }
}

export async function sendVerificationEmail(
  email: string,
  name: string | null,
) {
  const rawToken = randomBytes(32).toString("base64url");
  const hashedToken = hashToken(rawToken);
  const expires = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

  await prisma.verificationToken.deleteMany({ where: { identifier: email } });
  await prisma.verificationToken.create({
    data: { identifier: email, token: hashedToken, expires },
  });

  try {
    await deliverVerificationEmail(email, name, rawToken);
  } catch (error) {
    await prisma.verificationToken.deleteMany({
      where: { token: hashedToken },
    });
    throw error;
  }
}

export async function verifyEmailToken(token: string) {
  const hashedToken = hashToken(token);
  const now = new Date();

  return prisma.$transaction(async (transaction) => {
    const storedToken = await transaction.verificationToken.findUnique({
      where: { token: hashedToken },
    });

    if (!storedToken || storedToken.expires <= now) {
      return false;
    }

    const deleted = await transaction.verificationToken.deleteMany({
      where: { token: hashedToken, expires: { gt: now } },
    });

    if (deleted.count !== 1) {
      return false;
    }

    await transaction.user.update({
      where: { email: storedToken.identifier },
      data: { emailVerified: now },
    });

    return true;
  });
}

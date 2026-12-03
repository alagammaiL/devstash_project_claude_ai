import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { escapeHtml, getApplicationUrl, sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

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
    const verificationUrl = new URL("/verify-email", getApplicationUrl());
    verificationUrl.searchParams.set("token", rawToken);
    const greeting = name ? `Hi ${name},` : "Hello,";

    await sendEmail({
      to: email,
      subject: "Verify your DevStash email",
      html: `<p>${escapeHtml(greeting)}</p><p>Please verify your email address to finish setting up your DevStash account.</p><p><a href="${verificationUrl.toString()}">Verify email address</a></p><p>This link expires in 24 hours. If you did not create an account, you can ignore this email.</p>`,
      text: `${greeting}\n\nPlease verify your email address to finish setting up your DevStash account:\n${verificationUrl.toString()}\n\nThis link expires in 24 hours. If you did not create an account, you can ignore this email.`,
    });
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

    if (storedToken.identifier.startsWith("password-reset:")) {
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

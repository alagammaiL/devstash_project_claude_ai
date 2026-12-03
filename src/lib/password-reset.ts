import "server-only";

import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { escapeHtml, getApplicationUrl, sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;
const PASSWORD_RESET_IDENTIFIER_PREFIX = "password-reset:";
const PASSWORD_HASH_ROUNDS = 12;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function sendPasswordResetEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { email: true, name: true },
  });

  if (!user) {
    return;
  }

  const identifier = `${PASSWORD_RESET_IDENTIFIER_PREFIX}${user.email}`;
  const rawToken = randomBytes(32).toString("base64url");
  const hashedToken = hashToken(rawToken);
  const expires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

  await prisma.verificationToken.deleteMany({ where: { identifier } });
  await prisma.verificationToken.create({
    data: { identifier, token: hashedToken, expires },
  });

  try {
    const resetUrl = new URL("/reset-password", getApplicationUrl());
    resetUrl.searchParams.set("token", rawToken);
    const greeting = user.name
      ? `Hi ${escapeHtml(user.name)},`
      : "Hello,";

    await sendEmail({
      to: user.email,
      subject: "Reset your DevStash password",
      html: `<p>${greeting}</p><p>We received a request to reset your DevStash password.</p><p><a href="${resetUrl.toString()}">Reset password</a></p><p>This link expires in one hour. If you did not request a password reset, you can ignore this email.</p>`,
      text: `${user.name ? `Hi ${user.name},` : "Hello,"}\n\nWe received a request to reset your DevStash password.\n\nReset your password: ${resetUrl.toString()}\n\nThis link expires in one hour. If you did not request a password reset, you can ignore this email.`,
    });
  } catch (error) {
    await prisma.verificationToken.deleteMany({
      where: { token: hashedToken },
    });
    throw error;
  }
}

export async function resetPassword(token: string, password: string) {
  const hashedToken = hashToken(token);
  const storedToken = await prisma.verificationToken.findUnique({
    where: { token: hashedToken },
  });

  if (
    !storedToken ||
    !storedToken.identifier.startsWith(PASSWORD_RESET_IDENTIFIER_PREFIX) ||
    storedToken.expires <= new Date()
  ) {
    return false;
  }

  const email = storedToken.identifier.slice(
    PASSWORD_RESET_IDENTIFIER_PREFIX.length,
  );
  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
  const now = new Date();

  return prisma.$transaction(async (transaction) => {
    const deleted = await transaction.verificationToken.deleteMany({
      where: {
        identifier: storedToken.identifier,
        token: hashedToken,
        expires: { gt: now },
      },
    });

    if (deleted.count !== 1) {
      return false;
    }

    const updated = await transaction.user.updateMany({
      where: { email },
      data: { passwordHash },
    });

    if (updated.count !== 1) {
      return false;
    }

    await transaction.verificationToken.deleteMany({
      where: { identifier: storedToken.identifier },
    });

    return true;
  });
}

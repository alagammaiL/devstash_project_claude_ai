import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { changePasswordSchema } from "@/lib/auth-validation";
import { prisma } from "@/lib/prisma";

const PASSWORD_HASH_ROUNDS = 12;

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid password.",
      },
      { status: 400 },
    );
  }

  const userByEmail = session.user.email
    ? await prisma.user.findUnique({
        where: { email: session.user.email.toLowerCase() },
        select: { id: true, passwordHash: true },
      })
    : null;
  const user =
    userByEmail ??
    (await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, passwordHash: true },
    }));

  if (!user?.passwordHash) {
    return NextResponse.json(
      {
        success: false,
        error: "Password changes are only available for email accounts.",
      },
      { status: 403 },
    );
  }

  const passwordMatches = await bcrypt.compare(
    parsed.data.currentPassword,
    user.passwordHash,
  );
  if (!passwordMatches) {
    return NextResponse.json(
      { success: false, error: "Current password is incorrect." },
      { status: 400 },
    );
  }

  const passwordHash = await bcrypt.hash(
    parsed.data.password,
    PASSWORD_HASH_ROUNDS,
  );
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return NextResponse.json({
    success: true,
    data: { changed: true },
  });
}

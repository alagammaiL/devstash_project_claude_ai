import dotenv from "dotenv";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";

dotenv.config({ path: [".env.local", ".env"] });

const DEMO_EMAIL = "demo@devstash.io";
const EXECUTE_FLAG = "--execute";
const CONFIRMATION_FLAG = "--confirm=DELETE-NON-DEMO-USERS";

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("User cleanup is disabled when NODE_ENV is production.");
  }

  if (process.env.DATABASE_ENV?.toLowerCase() !== "development") {
    throw new Error(
      "Set DATABASE_ENV=Development only after confirming DATABASE_URL points to the Development database.",
    );
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be set before running user cleanup.");
  }

  const databaseUrl = new URL(connectionString);
  if (!["postgres:", "postgresql:"].includes(databaseUrl.protocol)) {
    throw new Error("DATABASE_URL must use PostgreSQL.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaNeon({ connectionString }),
  });

  try {
    const demoUser = await prisma.user.findUnique({
      where: { email: DEMO_EMAIL },
      select: { id: true },
    });

    if (!demoUser) {
      throw new Error(`Required demo user "${DEMO_EMAIL}" was not found; no data was changed.`);
    }

    const [otherUserCount, otherVerificationTokenCount] = await Promise.all([
      prisma.user.count({ where: { email: { not: DEMO_EMAIL } } }),
      prisma.verificationToken.count({
        where: { identifier: { not: DEMO_EMAIL } },
      }),
    ]);

    console.log(
      `Target: ${databaseUrl.hostname}/${databaseUrl.pathname.slice(1)}`,
    );
    console.log(`Preserving user: ${DEMO_EMAIL}`);
    console.log(`Other users to delete: ${otherUserCount}`);
    console.log(
      `Other verification tokens to delete: ${otherVerificationTokenCount}`,
    );
    console.log(
      "Deleting users will also cascade-delete their accounts, sessions, items, collections, tags, and item relations.",
    );

    const shouldExecute = process.argv.includes(EXECUTE_FLAG);
    if (!shouldExecute) {
      console.log("Dry run only. No data was changed.");
      console.log(
        `To execute, rerun with ${EXECUTE_FLAG} ${CONFIRMATION_FLAG}.`,
      );
      return;
    }

    if (!process.argv.includes(CONFIRMATION_FLAG)) {
      throw new Error(
        `Execution requires the exact confirmation flag ${CONFIRMATION_FLAG}.`,
      );
    }

    const deleted = await prisma.$transaction(
      async (transaction) => {
        const preservedUser = await transaction.user.findUnique({
          where: { email: DEMO_EMAIL },
          select: { id: true },
        });

        if (!preservedUser) {
          throw new Error(
            `Required demo user "${DEMO_EMAIL}" was not found; no data was changed.`,
          );
        }

        const verificationTokens =
          await transaction.verificationToken.deleteMany({
            where: { identifier: { not: DEMO_EMAIL } },
          });
        const users = await transaction.user.deleteMany({
          where: { email: { not: DEMO_EMAIL } },
        });

        return { users: users.count, verificationTokens: verificationTokens.count };
      },
      { timeout: 30_000 },
    );

    console.log(
      `Cleanup complete. Deleted ${deleted.users} users and ${deleted.verificationTokens} verification tokens.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("User cleanup failed:", error);
  process.exitCode = 1;
});

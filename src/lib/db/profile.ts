import "server-only";

import { prisma } from "@/lib/prisma";

export interface ProfileItemTypeCount {
  id: string;
  name: string;
  color: string;
  count: number;
}

export interface ProfileData {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  createdAt: Date;
  hasPassword: boolean;
  hasGitHubAccount: boolean;
  totalItems: number;
  totalCollections: number;
  itemTypes: ProfileItemTypeCount[];
}

export async function getProfileData(
  userId: string,
  email: string | null | undefined,
): Promise<ProfileData> {
  const resolvedUserId =
    (
      await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      })
    )?.id ??
    (
      email
        ? await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
            select: { id: true },
          })
        : null
    )?.id;

  if (!resolvedUserId) {
    throw new Error("Authenticated user was not found.");
  }

  const [
    user,
    totalItems,
    totalCollections,
    itemTypes,
    itemCounts,
    githubAccount,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: resolvedUserId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        passwordHash: true,
      },
    }),
    prisma.item.count({ where: { userId: resolvedUserId } }),
    prisma.collection.count({ where: { userId: resolvedUserId } }),
    prisma.itemType.findMany({
      where: { isSystem: true },
      select: { id: true, name: true, color: true },
    }),
    prisma.item.groupBy({
      by: ["typeId"],
      where: { userId: resolvedUserId },
      _count: { _all: true },
    }),
    prisma.account.findFirst({
      where: { userId: resolvedUserId, provider: "github" },
      select: { id: true },
    }),
  ]);

  if (!user) {
    throw new Error("Authenticated user was not found.");
  }

  const countByTypeId = new Map(
    itemCounts.map(({ typeId, _count }) => [typeId, _count._all]),
  );

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    createdAt: user.createdAt,
    hasPassword: Boolean(user.passwordHash),
    hasGitHubAccount: Boolean(githubAccount),
    totalItems,
    totalCollections,
    itemTypes: itemTypes
      .map((itemType) => ({
        ...itemType,
        count: countByTypeId.get(itemType.id) ?? 0,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

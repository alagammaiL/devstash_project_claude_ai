import { redirect } from "next/navigation";
import { auth } from "@/auth";
import DashboardShell from "@/components/layout/DashboardShell";
import ProfileContent from "@/components/profile/ProfileContent";
import { getDashboardCollections } from "@/lib/db/collections";
import { getDashboardItemTypes } from "@/lib/db/items";
import { getProfileData } from "@/lib/db/profile";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const userId = session.user.id;
  const [profile, collections, itemTypes] = await Promise.all([
    getProfileData(userId, session.user.email),
    getDashboardCollections(userId),
    getDashboardItemTypes(userId),
  ]);

  return (
    <DashboardShell
      collections={collections}
      itemTypes={itemTypes}
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      }}
    >
      <ProfileContent profile={profile} />
    </DashboardShell>
  );
}

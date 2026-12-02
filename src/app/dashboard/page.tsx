import DashboardContent from "@/components/dashboard/DashboardContent";
import DashboardShell from "@/components/layout/DashboardShell";
import { auth } from "@/auth";
import { getDashboardCollections } from "@/lib/db/collections";
import {
  getDashboardItemTypes,
  getDashboardItems,
} from "@/lib/db/items";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Authenticated user session is required.");
  }

  const userId = session.user.id;
  const [collections, itemTypes, dashboardItems] = await Promise.all([
    getDashboardCollections(userId),
    getDashboardItemTypes(userId),
    getDashboardItems(userId),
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
      <DashboardContent
        collections={collections}
        dashboardItems={dashboardItems}
      />
    </DashboardShell>
  );
}

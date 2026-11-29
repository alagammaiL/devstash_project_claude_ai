import DashboardContent from "@/components/dashboard/DashboardContent";
import DashboardShell from "@/components/layout/DashboardShell";
import { getDashboardCollections } from "@/lib/db/collections";
import {
  getDashboardItemTypes,
  getDashboardItems,
  getDashboardUserId,
} from "@/lib/db/items";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const userId = await getDashboardUserId();
  const [collections, itemTypes, dashboardItems] = await Promise.all([
    getDashboardCollections(userId),
    getDashboardItemTypes(userId),
    getDashboardItems(userId),
  ]);

  return (
    <DashboardShell collections={collections} itemTypes={itemTypes}>
      <DashboardContent
        collections={collections}
        dashboardItems={dashboardItems}
      />
    </DashboardShell>
  );
}

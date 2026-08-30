import { AnalyticsWorkspace } from "@/components/analytics/analytics-workspace";
import { getAnalytics } from "@/lib/data/analytics";

export default async function AnalyticsPage() {
  const analytics = await getAnalytics();

  return <AnalyticsWorkspace initialAnalytics={analytics} />;
}

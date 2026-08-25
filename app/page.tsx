import { Dashboard } from "@/components/dashboard/dashboard";
import { getLeadStats } from "@/lib/data/leads";

export default async function Home() {
  const stats = await getLeadStats();

  return <Dashboard stats={stats} />;
}

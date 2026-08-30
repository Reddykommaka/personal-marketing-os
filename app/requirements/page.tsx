import { RequirementsWorkspace } from "@/components/requirements/requirements-workspace";
import { getRequirements } from "@/lib/data/requirements";

export default async function RequirementsPage() {
  const requirements = await getRequirements();

  return <RequirementsWorkspace initialRequirements={requirements} />;
}

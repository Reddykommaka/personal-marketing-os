"use server";

import { updateLeadRequirements } from "@/lib/data/requirements";

export async function updateRequirementsWorkspaceAction(
  requirementsId: string,
  input: Parameters<typeof updateLeadRequirements>[1],
) {
  return updateLeadRequirements(requirementsId, input);
}

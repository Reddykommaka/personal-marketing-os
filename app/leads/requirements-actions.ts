"use server";

import {
  createLeadRequirements,
  updateLeadRequirements,
} from "@/lib/data/requirements";
import type { Database } from "@/lib/supabase/database.types";

type RequirementInsert =
  Database["public"]["Tables"]["requirements"]["Insert"];

type RequirementUpdate =
  Database["public"]["Tables"]["requirements"]["Update"];

export async function createRequirementsAction(
  input: Omit<RequirementInsert, "owner_id" | "lead_id"> & {
    lead_id: string;
  },
) {
  return createLeadRequirements(input);
}

export async function updateRequirementsAction(
  requirementsId: string,
  input: Omit<
    RequirementUpdate,
    "owner_id" | "lead_id" | "client_id"
  >,
) {
  return updateLeadRequirements(requirementsId, input);
}

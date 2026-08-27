"use server";

import { createLeadOpportunity } from "@/lib/data/opportunities";
import type { Database } from "@/lib/supabase/database.types";

type OpportunityInsert =
  Database["public"]["Tables"]["opportunities"]["Insert"];

export async function createOpportunityAction(
  input: Omit<OpportunityInsert, "owner_id" | "lead_id"> & {
    lead_id: string;
  },
) {
  return createLeadOpportunity(input);
}

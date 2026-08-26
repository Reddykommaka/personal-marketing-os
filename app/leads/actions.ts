"use server";

import { createLead } from "@/lib/data/lead-mutations";
import type { Database } from "@/lib/supabase/database.types";

type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];

export async function createLeadAction(
  input: Omit<LeadInsert, "owner_id">,
) {
  return createLead(input);
}

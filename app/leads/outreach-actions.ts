"use server";

import { generateAndSaveLeadOutreach } from "@/lib/data/lead-outreach";
import type { Database } from "@/lib/supabase/database.types";

type Lead = Database["public"]["Tables"]["leads"]["Row"];

export async function generateOutreachAction(lead: Lead) {
  return generateAndSaveLeadOutreach(lead);
}

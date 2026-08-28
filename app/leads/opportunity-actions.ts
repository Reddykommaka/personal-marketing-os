"use server";

import {
  createLeadOpportunity,
  updateLeadOpportunity,
} from "@/lib/data/opportunities";
import type { Database } from "@/lib/supabase/database.types";

type OpportunityInsert =
  Database["public"]["Tables"]["opportunities"]["Insert"];

type OpportunityStatus =
  Database["public"]["Enums"]["opportunity_status"];

type LeadStatus =
  Database["public"]["Enums"]["lead_status"];

const pipelineStages = [
  "DISCOVERY",
  "PROPOSAL",
  "NEGOTIATION",
] as const;

type PipelineStage = (typeof pipelineStages)[number];

export async function createOpportunityAction(
  input: Omit<OpportunityInsert, "owner_id" | "lead_id"> & {
    lead_id: string;
  },
) {
  return createLeadOpportunity(input);
}

export async function updateOpportunityAction(input: {
  opportunityId: string;
  stage?: PipelineStage;
  status?: OpportunityStatus;
  value?: number;
  probability?: number;
  expected_close_date?: string | null;
  notes?: string | null;
}) {
  return updateLeadOpportunity(input.opportunityId, {
    stage: input.stage,
    status: input.status,
    value: input.value,
    probability: input.probability,
    expected_close_date: input.expected_close_date,
    notes: input.notes,
  });
}

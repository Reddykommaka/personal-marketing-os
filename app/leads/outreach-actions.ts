"use server";

import {
  approveLeadMessage,
  generateAndSaveLeadOutreach,
  markLeadMessageSent,
} from "@/lib/data/lead-outreach";
import type { Database } from "@/lib/supabase/database.types";

type Lead = Database["public"]["Tables"]["leads"]["Row"];

export async function generateOutreachAction(lead: Lead) {
  return generateAndSaveLeadOutreach(lead);
}

export async function approveOutreachAction(messageId: string) {
  return approveLeadMessage(messageId);
}

export async function markOutreachSentAction(messageId: string) {
  return markLeadMessageSent(messageId);
}

export async function recordLeadResponseAction(input: {
  leadId: string;
  channel: string;
  content: string;
  occurredAt?: string;
}) {
  const { recordLeadResponse } = await import(
    "@/lib/data/lead-responses"
  );

  return recordLeadResponse(input);
}

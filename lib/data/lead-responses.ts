import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import { createLeadInteraction } from "@/lib/data/interactions";
import type { Database } from "@/lib/supabase/database.types";

type LeadStatus =
  Database["public"]["Enums"]["lead_status"];

const RESPONSE_SAFE_STATUSES: LeadStatus[] = [
  "NEW",
  "RESEARCHING",
  "QUALIFIED",
  "CONTACTED",
  "NURTURE",
];

export async function recordLeadResponse(input: {
  leadId: string;
  channel: string;
  content: string;
  occurredAt?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to record a response.");
  }

  const content = input.content.trim();

  if (!content) {
    throw new Error("Response content cannot be empty.");
  }

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("id, name, company_name, status")
    .eq("id", input.leadId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (leadError) {
    throw new Error(`Failed to load lead: ${leadError.message}`);
  }

  if (!lead) {
    throw new Error("Lead not found.");
  }

  const occurredAt = input.occurredAt ?? new Date().toISOString();

  /*
   * Prevent an identical response from being recorded twice.
   * This protects against double-clicks, retries, and repeated submissions.
   */
  const { data: duplicate, error: duplicateError } = await supabase
    .from("interactions")
    .select("id")
    .eq("lead_id", lead.id)
    .eq("owner_id", user.id)
    .eq("channel", input.channel)
    .eq("direction", "INBOUND")
    .eq("content", content)
    .limit(1)
    .maybeSingle();

  if (duplicateError) {
    throw new Error(
      `Failed to check duplicate response: ${duplicateError.message}`,
    );
  }

  if (duplicate) {
    throw new Error("This response has already been recorded.");
  }

  const interaction = await createLeadInteraction({
    lead_id: lead.id,
    contact_id: null,
    channel: input.channel,
    direction: "INBOUND",
    subject: "Lead response",
    content,
    occurred_at: occurredAt,
    metadata: {
      manually_recorded: true,
    },
  });

  /*
   * A response should advance early-stage leads to RESPONDED,
   * but must never move a later-stage opportunity backward.
   */
  if (RESPONSE_SAFE_STATUSES.includes(lead.status)) {
    const { error: updateError } = await supabase
      .from("leads")
      .update({
        status: "RESPONDED" satisfies LeadStatus,
      })
      .eq("id", lead.id)
      .eq("owner_id", user.id);

    if (updateError) {
      throw new Error(
        `Response recorded, but lead status update failed: ${updateError.message}`,
      );
    }
  }

  await createActivity({
    lead_id: lead.id,
    opportunity_id: null,
    type: "RESPONSE_RECEIVED",
    title: "Response received",
    description: `${input.channel} response recorded from ${lead.company_name || lead.name}.`,
    metadata: {
      interaction_id: interaction.id,
      channel: input.channel,
      occurred_at: occurredAt,
      previous_status: lead.status,
      status_changed: RESPONSE_SAFE_STATUSES.includes(lead.status),
    },
  });

  return {
    interaction,
    status: RESPONSE_SAFE_STATUSES.includes(lead.status)
      ? "RESPONDED"
      : lead.status,
    statusChanged: RESPONSE_SAFE_STATUSES.includes(lead.status),
  };
}

import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type OpportunityInsert =
  Database["public"]["Tables"]["opportunities"]["Insert"];

type OpportunityStatus =
  Database["public"]["Enums"]["opportunity_status"];

type LeadStatus =
  Database["public"]["Enums"]["lead_status"];

export async function createLeadOpportunity(
  input: Omit<
    OpportunityInsert,
    "owner_id" | "lead_id"
  > & {
    lead_id: string;
  },
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to create an opportunity.");
  }

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("id, name, company_name, status")
    .eq("id", input.lead_id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (leadError) {
    throw new Error(`Failed to verify lead: ${leadError.message}`);
  }

  if (!lead) {
    throw new Error("Lead not found.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("opportunities")
    .select("*")
    .eq("lead_id", lead.id)
    .eq("owner_id", user.id)
    .eq("status", "OPEN" satisfies OpportunityStatus)
    .limit(1)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to check existing opportunities: ${existingError.message}`,
    );
  }

  if (existing) {
    return {
      opportunity: existing,
      created: false,
    };
  }

  const { data: opportunity, error } = await supabase
    .from("opportunities")
    .insert({
      owner_id: user.id,
      lead_id: lead.id,
      name: input.name,
      status: input.status,
      stage: input.stage,
      value: input.value,
      probability: input.probability,
      expected_close_date: input.expected_close_date,
      notes: input.notes,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create opportunity: ${error.message}`);
  }

  const nextLeadStatus =
    input.stage === "DISCOVERY" ||
    input.stage === "PROPOSAL" ||
    input.stage === "NEGOTIATION"
      ? input.stage
      : ("DISCOVERY" satisfies LeadStatus);

  const { error: leadUpdateError } = await supabase
    .from("leads")
    .update({
      status: nextLeadStatus,
    })
    .eq("id", lead.id)
    .eq("owner_id", user.id);

  if (leadUpdateError) {
    throw new Error(
      `Opportunity created, but lead status update failed: ${leadUpdateError.message}`,
    );
  }

  await createActivity({
    lead_id: lead.id,
    opportunity_id: opportunity.id,
    type: "OPPORTUNITY_CREATED",
    title: "Opportunity created",
    description: `Sales opportunity created for ${lead.company_name || lead.name}.`,
    metadata: {
      opportunity_id: opportunity.id,
      value: opportunity.value,
      probability: opportunity.probability,
      stage: opportunity.stage,
    },
  });

  return {
    opportunity,
    created: true,
  };
}

export async function getLeadOpportunities(leadId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to view opportunities.");
  }

  const { data, error } = await supabase
    .from("opportunities")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load opportunities: ${error.message}`);
  }

  return data;
}

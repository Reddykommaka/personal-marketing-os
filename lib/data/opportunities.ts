import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type OpportunityInsert =
  Database["public"]["Tables"]["opportunities"]["Insert"];

type OpportunityUpdate =
  Database["public"]["Tables"]["opportunities"]["Update"];

type OpportunityStatus =
  Database["public"]["Enums"]["opportunity_status"];

type LeadStatus =
  Database["public"]["Enums"]["lead_status"];

const PIPELINE_STAGES = [
  "DISCOVERY",
  "PROPOSAL",
  "NEGOTIATION",
] as const;

type PipelineStage = (typeof PIPELINE_STAGES)[number];

function isPipelineStage(value: LeadStatus): value is PipelineStage {
  return PIPELINE_STAGES.includes(value as PipelineStage);
}

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in.");
  }

  return { supabase, user };
}

export async function createLeadOpportunity(
  input: Omit<OpportunityInsert, "owner_id" | "lead_id"> & {
    lead_id: string;
  },
) {
  const { supabase, user } = await getAuthenticatedUser();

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
    input.stage && isPipelineStage(input.stage)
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

export async function updateLeadOpportunity(
  opportunityId: string,
  input: {
    stage?: PipelineStage;
    status?: OpportunityStatus;
    value?: number;
    probability?: number;
    expected_close_date?: string | null;
    notes?: string | null;
  },
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("opportunities")
    .select("*")
    .eq("id", opportunityId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load opportunity: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Opportunity not found.");
  }

  if (existing.status !== "OPEN") {
    throw new Error("Closed opportunities cannot be edited.");
  }

  if (
    input.value !== undefined &&
    (!Number.isFinite(input.value) || input.value < 0)
  ) {
    throw new Error("Opportunity value must be a valid non-negative number.");
  }

  if (
    input.probability !== undefined &&
    (!Number.isFinite(input.probability) ||
      input.probability < 0 ||
      input.probability > 100)
  ) {
    throw new Error("Probability must be between 0 and 100.");
  }

  const nextStatus = input.status ?? existing.status;
  const nextStage = input.stage ?? existing.stage;

  const update: OpportunityUpdate = {
    ...(input.stage !== undefined ? { stage: input.stage } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.value !== undefined ? { value: input.value } : {}),
    ...(input.probability !== undefined
      ? { probability: input.probability }
      : {}),
    ...(input.expected_close_date !== undefined
      ? { expected_close_date: input.expected_close_date }
      : {}),
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
  };

  const { data: opportunity, error: updateError } = await supabase
    .from("opportunities")
    .update(update)
    .eq("id", existing.id)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (updateError) {
    throw new Error(
      `Failed to update opportunity: ${updateError.message}`,
    );
  }

  if (opportunity.lead_id) {
    let nextLeadStatus: LeadStatus | null = null;

    if (nextStatus === "WON") {
      nextLeadStatus = "WON";
    } else if (nextStatus === "LOST") {
      nextLeadStatus = "LOST";
    } else if (nextStatus === "OPEN" && isPipelineStage(nextStage)) {
      nextLeadStatus = nextStage;
    }

    if (nextLeadStatus) {
      const { error: leadUpdateError } = await supabase
        .from("leads")
        .update({
          status: nextLeadStatus,
        })
        .eq("id", opportunity.lead_id)
        .eq("owner_id", user.id);

      if (leadUpdateError) {
        throw new Error(
          `Opportunity updated, but lead status synchronization failed: ${leadUpdateError.message}`,
        );
      }
    }
  }

  const changes = {
    ...(input.stage !== undefined ? { stage: input.stage } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.value !== undefined ? { value: input.value } : {}),
    ...(input.probability !== undefined
      ? { probability: input.probability }
      : {}),
    ...(input.expected_close_date !== undefined
      ? { expected_close_date: input.expected_close_date }
      : {}),
  };

  const actionLabel =
    input.status === "WON"
      ? "Opportunity marked won"
      : input.status === "LOST"
        ? "Opportunity marked lost"
        : input.status === "ON_HOLD"
          ? "Opportunity placed on hold"
          : input.stage
            ? `Opportunity moved to ${input.stage}`
            : "Opportunity updated";

  await createActivity({
    lead_id: opportunity.lead_id,
    opportunity_id: opportunity.id,
    type: "OPPORTUNITY_UPDATED",
    title: actionLabel,
    description: `${opportunity.name} was updated.`,
    metadata: {
      opportunity_id: opportunity.id,
      previous_stage: existing.stage,
      previous_status: existing.status,
      changes,
    },
  });

  return opportunity;
}

export async function getLeadOpportunities(leadId: string) {
  const { supabase, user } = await getAuthenticatedUser();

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

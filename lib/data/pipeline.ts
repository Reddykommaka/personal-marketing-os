import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type Opportunity =
  Database["public"]["Tables"]["opportunities"]["Row"];

type Lead =
  Database["public"]["Tables"]["leads"]["Row"];

export const PIPELINE_STAGES = [
  "DISCOVERY",
  "PROPOSAL",
  "NEGOTIATION",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export type PipelineOpportunity = Opportunity & {
  lead: Pick<
    Lead,
    | "id"
    | "name"
    | "company_name"
    | "priority"
    | "opportunity_temperature"
    | "email"
    | "phone"
  > | null;
};

export async function getPipeline() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to view the pipeline.");
  }

  const { data: opportunities, error: opportunityError } =
    await supabase
      .from("opportunities")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });

  if (opportunityError) {
    throw new Error(
      `Failed to load opportunities: ${opportunityError.message}`,
    );
  }

  const records = opportunities ?? [];

  const leadIds = [
    ...new Set(
      records
        .map((item) => item.lead_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  let leads: Pick<
    Lead,
    | "id"
    | "name"
    | "company_name"
    | "priority"
    | "opportunity_temperature"
    | "email"
    | "phone"
  >[] = [];

  if (leadIds.length > 0) {
    const { data, error: leadError } = await supabase
      .from("leads")
      .select(
        "id, name, company_name, priority, opportunity_temperature, email, phone",
      )
      .in("id", leadIds)
      .eq("owner_id", user.id);

    if (leadError) {
      throw new Error(
        `Failed to load pipeline leads: ${leadError.message}`,
      );
    }

    leads = data ?? [];
  }

  const leadMap = new Map(
    leads.map((lead) => [lead.id, lead]),
  );

  const pipelineOpportunities: PipelineOpportunity[] =
    records.map((opportunity) => ({
      ...opportunity,
      lead: opportunity.lead_id
        ? leadMap.get(opportunity.lead_id) ?? null
        : null,
    }));

  const open = pipelineOpportunities.filter(
    (item) => item.status === "OPEN",
  );

  const won = pipelineOpportunities.filter(
    (item) => item.status === "WON",
  );

  const openValue = open.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0,
  );

  const weightedValue = open.reduce(
    (sum, item) =>
      sum +
      Number(item.value || 0) *
        (Number(item.probability || 0) / 100),
    0,
  );

  const wonValue = won.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0,
  );

  return {
    opportunities: pipelineOpportunities,
    metrics: {
      openValue,
      weightedValue,
      openCount: open.length,
      wonValue,
    },
  };
}

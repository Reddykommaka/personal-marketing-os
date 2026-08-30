import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type RequirementInsert =
  Database["public"]["Tables"]["requirements"]["Insert"];

type RequirementUpdate =
  Database["public"]["Tables"]["requirements"]["Update"];

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in.");
  }

  return { supabase, user };
}

export async function getLeadRequirements(leadId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("requirements")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load requirements: ${error.message}`);
  }

  return data;
}

export async function getRequirements() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("requirements")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load requirements: ${error.message}`);
  }

  return data;
}

export async function createLeadRequirements(
  input: Omit<RequirementInsert, "owner_id" | "lead_id"> & {
    lead_id: string;
  },
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("id, name, company_name")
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
    .from("requirements")
    .select("*")
    .eq("lead_id", lead.id)
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to check existing requirements: ${existingError.message}`,
    );
  }

  if (existing) {
    return {
      requirements: existing,
      created: false,
    };
  }

  const { data: requirements, error } = await supabase
    .from("requirements")
    .insert({
      owner_id: user.id,
      lead_id: lead.id,
      client_id: input.client_id ?? null,
      business_goal: input.business_goal ?? null,
      problem: input.problem ?? null,
      desired_outcome: input.desired_outcome ?? null,
      services_required: input.services_required ?? [],
      budget: input.budget ?? null,
      timeline: input.timeline ?? null,
      target_audience: input.target_audience ?? null,
      competitors: input.competitors ?? [],
      existing_tools: input.existing_tools ?? [],
      existing_website: input.existing_website ?? null,
      existing_marketing: input.existing_marketing ?? null,
      required_integrations: input.required_integrations ?? [],
      technical_requirements: input.technical_requirements ?? null,
      content_requirements: input.content_requirements ?? null,
      design_requirements: input.design_requirements ?? null,
      special_instructions: input.special_instructions ?? null,
      missing_information: input.missing_information ?? [],
      source_conversation: input.source_conversation ?? null,
      structured_by_ai: input.structured_by_ai ?? false,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create requirements: ${error.message}`);
  }

  await createActivity({
    lead_id: lead.id,
    opportunity_id: null,
    type: "REQUIREMENTS_CREATED",
    title: "Requirements captured",
    description: `Discovery requirements captured for ${lead.company_name || lead.name}.`,
    metadata: {
      requirements_id: requirements.id,
      structured_by_ai: requirements.structured_by_ai,
    },
  });

  return {
    requirements,
    created: true,
  };
}

export async function updateLeadRequirements(
  requirementsId: string,
  input: Omit<RequirementUpdate, "owner_id" | "lead_id" | "client_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("requirements")
    .select("*")
    .eq("id", requirementsId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load requirements: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Requirements not found.");
  }

  const { data: requirements, error } = await supabase
    .from("requirements")
    .update(input)
    .eq("id", requirementsId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update requirements: ${error.message}`);
  }

  await createActivity({
    lead_id: existing.lead_id,
    opportunity_id: null,
    type: "REQUIREMENTS_UPDATED",
    title: "Requirements updated",
    description: "Discovery requirements were updated.",
    metadata: {
      requirements_id: requirements.id,
      structured_by_ai: requirements.structured_by_ai,
    },
  });

  return requirements;
}

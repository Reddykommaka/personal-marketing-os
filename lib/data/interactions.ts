import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type InteractionInsert =
  Database["public"]["Tables"]["interactions"]["Insert"];

export async function createLeadInteraction(
  input: Omit<InteractionInsert, "owner_id">,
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
    throw new Error("You must be signed in to create an interaction.");
  }

  if (input.lead_id) {
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .select("id")
      .eq("id", input.lead_id)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (leadError) {
      throw new Error(`Failed to verify lead: ${leadError.message}`);
    }

    if (!lead) {
      throw new Error("Lead not found.");
    }
  }

  const { data, error } = await supabase
    .from("interactions")
    .insert({
      ...input,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create interaction: ${error.message}`);
  }

  return data;
}

export async function getLeadInteractions(leadId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to view interactions.");
  }

  const { data, error } = await supabase
    .from("interactions")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .order("occurred_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load interactions: ${error.message}`);
  }

  return data;
}

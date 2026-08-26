import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type Followup =
  Database["public"]["Tables"]["followups"]["Row"];

type FollowupResult = {
  followup: Followup;
  created: boolean;
};

export async function getLeadFollowup(leadId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to view follow-ups.");
  }

  const { data, error } = await supabase
    .from("followups")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .order("next_contact_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load follow-up: ${error.message}`);
  }

  return data;
}

export async function createLeadFollowup(
  leadId: string,
  daysFromNow = 3,
): Promise<FollowupResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to schedule a follow-up.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("followups")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to check existing follow-up: ${existingError.message}`,
    );
  }

  if (existing) {
    return {
      followup: existing,
      created: false,
    };
  }

  const nextContact = new Date();
  nextContact.setDate(nextContact.getDate() + daysFromNow);

  const { data, error } = await supabase
    .from("followups")
    .insert({
      owner_id: user.id,
      lead_id: leadId,
      last_contacted_at: null,
      next_contact_at: nextContact.toISOString(),
      followup_count: 0,
      response: null,
      status: "SCHEDULED",
      priority: "MEDIUM",
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create follow-up: ${error.message}`);
  }

  return {
    followup: data,
    created: true,
  };
}

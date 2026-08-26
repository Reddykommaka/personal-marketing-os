import { createClient } from "@/lib/supabase/server";

export async function getLeads() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("leads")
    .select(`
      id,
      owner_id,
      name,
      company_name,
      website,
      email,
      phone,
      location,
      industry,
      business_type,
      source_id,
      services_potentially_needed,
      notes,
      status,
      priority,
      lead_score,
      opportunity_score,
      opportunity_temperature,
      created_at,
      last_contacted_at,
      next_followup_at
    `)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load leads: ${error.message}`);
  }

  return data;
}

export async function getLeadStats() {
  const leads = await getLeads();

  const now = new Date();

  return {
    total: leads.length,

    newLeads: leads.filter(
      (lead) => lead.status === "NEW",
    ).length,

    hotLeads: leads.filter(
      (lead) => lead.opportunity_temperature === "HOT",
    ).length,

    qualifiedLeads: leads.filter(
      (lead) => lead.status === "QUALIFIED",
    ).length,

    followUpsDue: leads.filter(
      (lead) =>
        lead.next_followup_at &&
        new Date(lead.next_followup_at) <= now,
    ).length,
  };
}

export async function getLeadSources() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("lead_sources")
    .select("id, name, description")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load lead sources: ${error.message}`);
  }

  return data;
}

export async function getLeadById(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to view a lead.");
  }

  const { data, error } = await supabase
    .from("leads")
    .select(`
      id,
      owner_id,
      company_id,
      contact_id,
      source_id,
      name,
      company_name,
      website,
      email,
      phone,
      location,
      industry,
      business_type,
      social_links,
      services_potentially_needed,
      notes,
      status,
      priority,
      lead_score,
      opportunity_score,
      opportunity_temperature,
      created_at,
      last_contacted_at,
      next_followup_at,
      updated_at
    `)
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load lead: ${error.message}`);
  }

  return data;
}

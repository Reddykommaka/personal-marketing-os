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
      email,
      phone,
      location,
      industry,
      business_type,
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

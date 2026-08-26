import { createClient } from "@/lib/supabase/server";
import { analyzeLead } from "@/lib/scoring/lead-intelligence";
import { createActivity } from "@/lib/data/activities";
export type LeadIntelligenceRecord = {
  id: string;
  owner_id: string;
  name: string;
  company_name: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  industry: string | null;
  business_type: string | null;
  services_potentially_needed: string[];
  notes: string | null;
  lead_score: number;
  opportunity_score: number;
};

export async function analyzeAndSaveLead(
  lead: LeadIntelligenceRecord,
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
    throw new Error("You must be signed in to analyze a lead.");
  }

  if (lead.owner_id !== user.id) {
    throw new Error("You are not allowed to analyze this lead.");
  }

  const analysis = analyzeLead({
    name: lead.name,
    company_name: lead.company_name,
    website: lead.website,
    email: lead.email,
    phone: lead.phone,
    location: lead.location,
    industry: lead.industry,
    business_type: lead.business_type,
    services_potentially_needed: lead.services_potentially_needed,
    notes: lead.notes,
    lead_score: lead.lead_score,
    opportunity_score: lead.opportunity_score,
  });

  const { data: savedAnalysis, error: analysisError } = await supabase
    .from("lead_analysis")
    .insert({
      owner_id: user.id,
      lead_id: lead.id,
      verified_information: analysis.verified_information,
      ai_inferences: analysis.ai_inferences,
      prospect_summary: analysis.prospect_summary,
      business_problems: analysis.business_problems,
      opportunities: analysis.opportunities,
      recommended_services: analysis.recommended_services,
      recommended_offer: analysis.recommended_offer,
      recommended_outreach_angle: analysis.recommended_outreach_angle,
      next_action: analysis.next_action,
    })
    .select()
    .single();

  if (analysisError) {
    throw new Error(`Failed to save lead analysis: ${analysisError.message}`);
  }

  const { data: savedScore, error: scoreError } = await supabase
    .from("lead_scores")
    .insert({
      owner_id: user.id,
      lead_id: lead.id,
      website_opportunity: analysis.website_opportunity,
      seo_opportunity: analysis.seo_opportunity,
      marketing_opportunity: analysis.marketing_opportunity,
      automation_opportunity: analysis.automation_opportunity,
      business_fit: analysis.business_fit,
      potential_value: analysis.potential_value,
      total_score: analysis.total_score,
    })
    .select()
    .single();

  if (scoreError) {
    throw new Error(`Failed to save lead score: ${scoreError.message}`);
  }

  await createActivity({
    lead_id: lead.id,
    opportunity_id: null,
    type: "LEAD_ANALYZED",
    title: "Lead intelligence analyzed",
    description: "Lead qualification and opportunity intelligence were calculated.",
    metadata: {
      total_score: analysis.total_score,
      potential_value: analysis.potential_value,
      recommended_services: analysis.recommended_services,
    },
  });

  return {
    analysis: savedAnalysis,
    score: savedScore,
  };
}

export async function getLeadIntelligence(leadId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in to view lead intelligence.");
  }

  const [{ data: analysis, error: analysisError }, { data: score, error: scoreError }] =
    await Promise.all([
      supabase
        .from("lead_analysis")
        .select("*")
        .eq("lead_id", leadId)
        .eq("owner_id", user.id)
        .order("analyzed_at", { ascending: false })
        .limit(1)
        .maybeSingle(),

      supabase
        .from("lead_scores")
        .select("*")
        .eq("lead_id", leadId)
        .eq("owner_id", user.id)
        .order("calculated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  if (analysisError) {
    throw new Error(`Failed to load lead analysis: ${analysisError.message}`);
  }

  if (scoreError) {
    throw new Error(`Failed to load lead score: ${scoreError.message}`);
  }

  return {
    analysis,
    score,
  };
}

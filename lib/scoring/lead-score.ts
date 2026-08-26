export type LeadScoringInput = {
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
  lead_source_available: boolean;
  engagement_signal: boolean;
  opportunity_signal: boolean;
};

function present(value: string | null | undefined) {
  return Boolean(value?.trim());
}

export function calculateLeadScore(input: LeadScoringInput): number {
  let score = 0;

  if (present(input.name)) score += 10;
  if (present(input.company_name)) score += 10;
  if (present(input.email)) score += 10;
  if (present(input.phone)) score += 10;
  if (present(input.website)) score += 10;
  if (present(input.location)) score += 5;
  if (present(input.industry)) score += 10;
  if (present(input.business_type)) score += 5;
  if (input.services_potentially_needed.length > 0) score += 10;
  if (present(input.notes)) score += 5;
  if (input.lead_source_available) score += 5;
  if (input.engagement_signal) score += 5;
  if (input.opportunity_signal) score += 5;

  return Math.min(100, score);
}

export function calculateOpportunityScore(input: LeadScoringInput): number {
  let score = 0;

  if (present(input.company_name)) score += 10;
  if (present(input.business_type)) score += 10;
  if (present(input.industry)) score += 10;
  if (input.services_potentially_needed.length > 0) score += 20;
  if (input.opportunity_signal) score += 20;
  if (input.engagement_signal) score += 15;
  if (present(input.website)) score += 5;
  if (present(input.email) || present(input.phone)) score += 10;

  return Math.min(100, score);
}

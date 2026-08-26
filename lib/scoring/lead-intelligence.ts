export type LeadIntelligenceInput = {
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

export type LeadIntelligenceResult = {
  website_opportunity: number;
  seo_opportunity: number;
  marketing_opportunity: number;
  automation_opportunity: number;
  business_fit: number;
  potential_value: number;
  total_score: number;

  prospect_summary: string;
  business_problems: string[];
  opportunities: string[];
  recommended_services: string[];
  recommended_offer: string;
  recommended_outreach_angle: string;
  next_action: string;

  verified_information: Record<string, string | number | null>;
  ai_inferences: Record<string, string | number | string[]>;
};

function has(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}

function includesAny(
  values: string[],
  keywords: string[],
): boolean {
  const normalized = values.map((value) => value.toLowerCase());

  return keywords.some((keyword) =>
    normalized.some((value) => value.includes(keyword)),
  );
}

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function analyzeLead(
  input: LeadIntelligenceInput,
): LeadIntelligenceResult {
  const services = input.services_potentially_needed ?? [];
  const websiteOpportunity = clamp(
    (has(input.website) ? 25 : 65) +
      (includesAny(services, ["website", "web", "app"]) ? 25 : 0) +
      (has(input.business_type) ? 10 : 0),
  );

  const seoOpportunity = clamp(
    (has(input.website) ? 30 : 45) +
      (includesAny(services, ["seo", "search"]) ? 30 : 0) +
      (has(input.industry) ? 15 : 0),
  );

  const marketingOpportunity = clamp(
    35 +
      (includesAny(services, [
        "marketing",
        "social",
        "content",
        "branding",
      ])
        ? 30
        : 0) +
      (has(input.industry) ? 15 : 0) +
      (has(input.company_name) ? 10 : 0),
  );

  const automationOpportunity = clamp(
    25 +
      (includesAny(services, [
        "automation",
        "ai",
        "app",
        "software",
      ])
        ? 40
        : 0) +
      (has(input.business_type) ? 15 : 0),
  );

  const businessFit = clamp(
    30 +
      (has(input.company_name) ? 15 : 0) +
      (has(input.industry) ? 15 : 0) +
      (has(input.business_type) ? 15 : 0) +
      (has(input.website) ? 5 : 0) +
      (has(input.email) || has(input.phone) ? 10 : 0),
  );

  const potentialValue = clamp(
    input.opportunity_score * 0.6 +
      input.lead_score * 0.4,
  );

  const totalScore = clamp(
    websiteOpportunity * 0.15 +
      seoOpportunity * 0.15 +
      marketingOpportunity * 0.2 +
      automationOpportunity * 0.2 +
      businessFit * 0.15 +
      potentialValue * 0.15,
  );

  const recommendedServices = [
    ...(websiteOpportunity >= 60 ? ["Website / Web Development"] : []),
    ...(seoOpportunity >= 60 ? ["SEO"] : []),
    ...(marketingOpportunity >= 60 ? ["Digital Marketing"] : []),
    ...(automationOpportunity >= 60 ? ["AI Automation"] : []),
  ];

  if (recommendedServices.length === 0) {
    recommendedServices.push("Marketing Consultation");
  }

  const businessName = input.company_name || input.name;

  const prospectSummary = `${businessName} is a ${input.business_type || "business"} prospect${
    input.industry ? ` in the ${input.industry} industry` : ""
  }. Current qualification indicates a ${input.opportunity_score >= 70 ? "strong" : input.opportunity_score >= 45 ? "moderate" : "developing"} opportunity.`;

  const businessProblems = [
    !has(input.website)
      ? "No website information is currently available."
      : "Website presence requires further assessment.",
    !has(input.email) && !has(input.phone)
      ? "No direct contact channel is currently available."
      : "Contact channel is available for outreach.",
    input.opportunity_score < 50
      ? "Business need and buying intent require further qualification."
      : "Business need appears sufficiently strong for qualification.",
  ];

  const opportunities = [
    websiteOpportunity >= 60
      ? "Potential website or conversion improvement opportunity."
      : "Website opportunity needs deeper assessment.",
    marketingOpportunity >= 60
      ? "Potential customer acquisition and marketing improvement."
      : "Marketing opportunity needs deeper assessment.",
    automationOpportunity >= 60
      ? "Potential workflow or AI automation opportunity."
      : "Automation opportunity needs deeper assessment.",
  ];

  const recommendedOffer =
    recommendedServices.length === 1
      ? `${recommendedServices[0]} Growth Package`
      : "Digital Growth & Automation Audit";

  const recommendedOutreachAngle =
    input.opportunity_score >= 70
      ? `Lead with a specific growth opportunity for ${businessName} and propose a short discovery call.`
      : `Lead with a low-friction audit for ${businessName} and ask one qualification question before pitching.`;

  const nextAction =
    input.opportunity_score >= 70
      ? "Contact the prospect with a personalized outreach message."
      : "Research the prospect further and identify one concrete business opportunity.";

  return {
    website_opportunity: websiteOpportunity,
    seo_opportunity: seoOpportunity,
    marketing_opportunity: marketingOpportunity,
    automation_opportunity: automationOpportunity,
    business_fit: businessFit,
    potential_value: potentialValue,
    total_score: totalScore,
    prospect_summary: prospectSummary,
    business_problems: businessProblems,
    opportunities,
    recommended_services: recommendedServices,
    recommended_offer: recommendedOffer,
    recommended_outreach_angle: recommendedOutreachAngle,
    next_action: nextAction,
    verified_information: {
      name: input.name,
      company_name: input.company_name,
      website: input.website,
      email: input.email,
      phone: input.phone,
      location: input.location,
      industry: input.industry,
      business_type: input.business_type,
      lead_score: input.lead_score,
      opportunity_score: input.opportunity_score,
    },
    ai_inferences: {
      qualification_level:
        totalScore >= 70
          ? "HIGH"
          : totalScore >= 45
            ? "MEDIUM"
            : "LOW",
      recommended_services: recommendedServices,
      estimated_potential_score: potentialValue,
    },
  };
}

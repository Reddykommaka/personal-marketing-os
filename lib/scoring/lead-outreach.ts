export type LeadOutreachInput = {
  name: string;
  company_name: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  industry: string | null;
  business_type: string | null;
  services_potentially_needed: string[];
  opportunity_score: number;
  lead_score: number;
  recommended_services: string[];
  recommended_offer: string | null;
  recommended_outreach_angle: string | null;
  next_action: string | null;
};

export type LeadOutreachResult = {
  recommended_channel: "EMAIL" | "WHATSAPP" | "LINKEDIN";
  personalization_data: Record<string, string | string[] | number | null>;
  email_subject: string;
  email_body: string;
  whatsapp_body: string;
  linkedin_body: string;
  followup_body: string;
  first_action: string;
};

function displayName(input: LeadOutreachInput): string {
  return input.name.trim() || "there";
}

function companyName(input: LeadOutreachInput): string {
  return input.company_name?.trim() || "your business";
}

function serviceLabel(input: LeadOutreachInput): string {
  if (input.recommended_services.length === 0) {
    return "digital growth";
  }

  if (input.recommended_services.length === 1) {
    return input.recommended_services[0];
  }

  return input.recommended_services.slice(0, 2).join(" and ");
}

function chooseChannel(
  input: LeadOutreachInput,
): "EMAIL" | "WHATSAPP" | "LINKEDIN" {
  if (input.email?.trim()) {
    return "EMAIL";
  }

  if (input.phone?.trim()) {
    return "WHATSAPP";
  }

  return "LINKEDIN";
}

export function generateLeadOutreach(
  input: LeadOutreachInput,
): LeadOutreachResult {
  const name = displayName(input);
  const company = companyName(input);
  const service = serviceLabel(input);
  const channel = chooseChannel(input);

  const angle =
    input.recommended_outreach_angle ||
    `Identify a practical ${service.toLowerCase()} opportunity for ${company}.`;

  const offer =
    input.recommended_offer ||
    `${service} Growth Consultation`;

  const emailSubject =
    input.opportunity_score >= 70
      ? `${company}: quick growth opportunity`
      : `A quick idea for ${company}`;

  const emailBody = `Hi ${name},

I was looking at ${company} and noticed there may be an opportunity around ${service.toLowerCase()}.

${angle}

I work with businesses on practical digital growth and automation systems. Rather than sending a generic pitch, I would be happy to share one or two specific ideas relevant to ${company}.

If useful, I can put together a short ${offer.toLowerCase()} outline for you.

Would you be open to a quick conversation?

Best,
Your Name`;

  const whatsappBody = `Hi ${name}, I came across ${company} and noticed a potential opportunity around ${service.toLowerCase()}.

${angle}

I have a couple of practical ideas that could be worth exploring. Would you be open to a quick chat?`;

  const linkedinBody = `Hi ${name}, I came across ${company} and noticed a potential opportunity around ${service.toLowerCase()}.

${angle}

I help businesses identify practical growth and automation opportunities. Happy to share a couple of ideas if that's useful.`;

  const followupBody = `Hi ${name}, just following up on my note about ${company}.

I had a couple of ideas around ${service.toLowerCase()} that may be worth exploring. If this is relevant, I can send over a short outline with the potential opportunity and next steps.

Would that be useful?`;

  const firstAction =
    input.opportunity_score >= 70
      ? `Send a personalized ${channel.toLowerCase()} message today and propose a short discovery call.`
      : `Research ${company} further, validate one concrete opportunity, then send a personalized ${channel.toLowerCase()} message.`;

  return {
    recommended_channel: channel,
    personalization_data: {
      prospect_name: input.name,
      company_name: input.company_name,
      industry: input.industry,
      business_type: input.business_type,
      website: input.website,
      recommended_services: input.recommended_services,
      recommended_offer: offer,
      opportunity_score: input.opportunity_score,
      lead_score: input.lead_score,
    },
    email_subject: emailSubject,
    email_body: emailBody,
    whatsapp_body: whatsappBody,
    linkedin_body: linkedinBody,
    followup_body: followupBody,
    first_action: firstAction,
  };
}

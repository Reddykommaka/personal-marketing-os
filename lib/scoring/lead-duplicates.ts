import {
  normalizeCompanyName,
  normalizeEmail,
  normalizePersonName,
  normalizePhone,
  normalizeWebsite,
} from "@/lib/scoring/lead-normalization";

export type LeadDuplicateRecord = {
  id: string;
  name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
};

export type LeadDuplicateMatchType =
  | "email"
  | "phone"
  | "website"
  | "company_name";

export type LeadDuplicateMatch = {
  lead: LeadDuplicateRecord;
  matches: LeadDuplicateMatchType[];
};

export type LeadDuplicateInput = {
  id?: string;
  name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
};

export function findLeadDuplicates(
  input: LeadDuplicateInput,
  existingLeads: LeadDuplicateRecord[],
): LeadDuplicateMatch[] {
  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);
  const website = normalizeWebsite(input.website);
  const name = normalizePersonName(input.name);
  const company = normalizeCompanyName(input.company_name);

  return existingLeads
    .filter((lead) => lead.id !== input.id)
    .map((lead) => {
      const matches: LeadDuplicateMatchType[] = [];

      if (email && normalizeEmail(lead.email) === email) {
        matches.push("email");
      }

      if (phone && normalizePhone(lead.phone) === phone) {
        matches.push("phone");
      }

      if (website && normalizeWebsite(lead.website) === website) {
        matches.push("website");
      }

      if (
        name &&
        company &&
        normalizePersonName(lead.name) === name &&
        normalizeCompanyName(lead.company_name) === company
      ) {
        matches.push("company_name");
      }

      return { lead, matches };
    })
    .filter((match) => match.matches.length > 0);
}

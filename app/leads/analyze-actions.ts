"use server";

import { analyzeAndSaveLead } from "@/lib/data/lead-intelligence";

export type LeadAnalysisInput = {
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

export async function analyzeLeadAction(input: LeadAnalysisInput) {
  return analyzeAndSaveLead(input);
}

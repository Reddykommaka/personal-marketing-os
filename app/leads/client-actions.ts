"use server";

import { convertLeadToClient } from "@/lib/data/clients";

export async function convertLeadToClientAction(leadId: string) {
  return convertLeadToClient(leadId);
}

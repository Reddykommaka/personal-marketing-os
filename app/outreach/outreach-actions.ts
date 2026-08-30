"use server";

import {
  createOutreachMessage,
  updateOutreachMessage,
} from "@/lib/data/outreach";

export async function createOutreachMessageAction(
  input: Parameters<typeof createOutreachMessage>[0],
) {
  return createOutreachMessage(input);
}

export async function updateOutreachMessageAction(
  id: string,
  input: Parameters<typeof updateOutreachMessage>[1],
) {
  return updateOutreachMessage(id, input);
}

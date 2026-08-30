"use server";

import {
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
  toggleWorkflow,
} from "@/lib/data/workflows";

export async function createWorkflowAction(
  input: Parameters<typeof createWorkflow>[0],
) {
  return createWorkflow(input);
}

export async function updateWorkflowAction(
  id: string,
  input: Parameters<typeof updateWorkflow>[1],
) {
  return updateWorkflow(id, input);
}

export async function deleteWorkflowAction(id: string) {
  return deleteWorkflow(id);
}

export async function toggleWorkflowAction(
  id: string,
  enabled: boolean,
) {
  return toggleWorkflow(id, enabled);
}

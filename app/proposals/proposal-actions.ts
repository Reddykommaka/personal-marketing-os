"use server";

import {
  createProposal,
  updateProposal,
  createProposalItem,
  updateProposalItem,
  deleteProposalItem,
} from "@/lib/data/proposals";

export async function createProposalAction(
  input: Parameters<typeof createProposal>[0],
) {
  return createProposal(input);
}

export async function updateProposalAction(
  proposalId: string,
  input: Parameters<typeof updateProposal>[1],
) {
  return updateProposal(proposalId, input);
}

export async function createProposalItemAction(
  input: Parameters<typeof createProposalItem>[0],
) {
  return createProposalItem(input);
}

export async function updateProposalItemAction(
  itemId: string,
  input: Parameters<typeof updateProposalItem>[1],
) {
  return updateProposalItem(itemId, input);
}

export async function deleteProposalItemAction(itemId: string) {
  return deleteProposalItem(itemId);
}

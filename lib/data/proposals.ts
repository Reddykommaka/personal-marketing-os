import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type ProposalInsert =
  Database["public"]["Tables"]["proposals"]["Insert"];

type ProposalUpdate =
  Database["public"]["Tables"]["proposals"]["Update"];

type ProposalItemInsert =
  Database["public"]["Tables"]["proposal_items"]["Insert"];

type ProposalItemUpdate =
  Database["public"]["Tables"]["proposal_items"]["Update"];

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in.");
  }

  return { supabase, user };
}

async function verifyLead(
  supabase: Awaited<ReturnType<typeof createClient>>,
  leadId: string,
  ownerId: string,
) {
  const { data: lead, error } = await supabase
    .from("leads")
    .select("id, name, company_name")
    .eq("id", leadId)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to verify lead: ${error.message}`);
  }

  if (!lead) {
    throw new Error("Lead not found.");
  }

  return lead;
}

export async function getProposals() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load proposals: ${error.message}`);
  }

  return data;
}

export async function getLeadProposals(leadId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  await verifyLead(supabase, leadId, user.id);

  const { data, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("lead_id", leadId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load proposals: ${error.message}`);
  }

  return data;
}

export async function getProposalById(proposalId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: proposal, error } = await supabase
    .from("proposals")
    .select("*")
    .eq("id", proposalId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load proposal: ${error.message}`);
  }

  if (!proposal) {
    return null;
  }

  const { data: items, error: itemsError } = await supabase
    .from("proposal_items")
    .select("*")
    .eq("proposal_id", proposal.id)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });

  if (itemsError) {
    throw new Error(`Failed to load proposal items: ${itemsError.message}`);
  }

  return {
    proposal,
    items: items ?? [],
  };
}

export async function createProposal(
  input: Omit<ProposalInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  if (!input.lead_id) {
    throw new Error("A proposal must belong to a lead.");
  }

  const lead = await verifyLead(
    supabase,
    input.lead_id,
    user.id,
  );

  const { data: proposal, error } = await supabase
    .from("proposals")
    .insert({
      ...input,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create proposal: ${error.message}`);
  }

  await createActivity({
    lead_id: lead.id,
    opportunity_id: null,
    type: "PROPOSAL_CREATED",
    title: "Proposal created",
    description: `${proposal.title} was created for ${
      lead.company_name || lead.name
    }.`,
    metadata: {
      proposal_id: proposal.id,
      lead_id: lead.id,
    },
  });

  return proposal;
}

export async function updateProposal(
  proposalId: string,
  input: Omit<ProposalUpdate, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("proposals")
    .select("*")
    .eq("id", proposalId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load proposal: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Proposal not found.");
  }

  if (input.lead_id !== undefined && input.lead_id !== null) {
    await verifyLead(supabase, input.lead_id, user.id);
  }

  const { data: proposal, error } = await supabase
    .from("proposals")
    .update(input)
    .eq("id", proposalId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update proposal: ${error.message}`);
  }

  await createActivity({
    lead_id: proposal.lead_id,
    opportunity_id: null,
    type: "PROPOSAL_UPDATED",
    title: "Proposal updated",
    description: `${proposal.title} was updated.`,
    metadata: {
      proposal_id: proposal.id,
      status: proposal.status,
    },
  });

  return proposal;
}

export async function createProposalItem(
  input: Omit<ProposalItemInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: proposal, error: proposalError } = await supabase
    .from("proposals")
    .select("id, title, lead_id")
    .eq("id", input.proposal_id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (proposalError) {
    throw new Error(
      `Failed to verify proposal: ${proposalError.message}`,
    );
  }

  if (!proposal) {
    throw new Error("Proposal not found.");
  }

  const { data: item, error } = await supabase
    .from("proposal_items")
    .insert({
      ...input,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create proposal item: ${error.message}`);
  }

  await createActivity({
    lead_id: proposal.lead_id,
    opportunity_id: null,
    type: "PROPOSAL_ITEM_CREATED",
    title: "Proposal item added",
    description: `${item.name} was added to ${proposal.title}.`,
    metadata: {
      proposal_id: proposal.id,
      proposal_item_id: item.id,
    },
  });

  return item;
}

export async function updateProposalItem(
  itemId: string,
  input: Omit<ProposalItemUpdate, "owner_id" | "proposal_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("proposal_items")
    .select("*")
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load proposal item: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Proposal item not found.");
  }

  const { data: item, error } = await supabase
    .from("proposal_items")
    .update(input)
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update proposal item: ${error.message}`);
  }

  return item;
}

export async function deleteProposalItem(itemId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("proposal_items")
    .select("*")
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load proposal item: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Proposal item not found.");
  }

  const { error } = await supabase
    .from("proposal_items")
    .delete()
    .eq("id", itemId)
    .eq("owner_id", user.id);

  if (error) {
    throw new Error(`Failed to delete proposal item: ${error.message}`);
  }

  return existing;
}

import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type WorkflowInsert =
  Database["public"]["Tables"]["workflows"]["Insert"];

type WorkflowUpdate =
  Database["public"]["Tables"]["workflows"]["Update"];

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

export async function getWorkflows() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("workflows")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load workflows: ${error.message}`);
  }

  return data;
}

export async function getWorkflowById(id: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("workflows")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load workflow: ${error.message}`);
  }

  return data;
}

export async function createWorkflow(
  input: Omit<WorkflowInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  if (!input.name?.trim()) {
    throw new Error("Workflow name is required.");
  }

  if (!input.trigger_type?.trim()) {
    throw new Error("Trigger type is required.");
  }

  const { data, error } = await supabase
    .from("workflows")
    .insert({
      ...input,
      name: input.name.trim(),
      trigger_type: input.trigger_type.trim(),
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create workflow: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "WORKFLOW_CREATED",
    title: "Automation created",
    description: `${data.name} was created.`,
    metadata: {
      workflow_id: data.id,
      trigger_type: data.trigger_type,
      enabled: data.enabled,
    },
  });

  return data;
}

export async function updateWorkflow(
  id: string,
  input: Omit<WorkflowUpdate, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("workflows")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(`Failed to load workflow: ${existingError.message}`);
  }

  if (!existing) {
    throw new Error("Workflow not found.");
  }

  if (input.name !== undefined && !input.name.trim()) {
    throw new Error("Workflow name is required.");
  }

  if (
    input.trigger_type !== undefined &&
    !input.trigger_type.trim()
  ) {
    throw new Error("Trigger type is required.");
  }

  const update: WorkflowUpdate = {
    ...input,
    name: input.name?.trim(),
    trigger_type: input.trigger_type?.trim(),
  };

  const { data, error } = await supabase
    .from("workflows")
    .update(update)
    .eq("id", id)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update workflow: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "WORKFLOW_UPDATED",
    title: "Automation updated",
    description: `${data.name} was updated.`,
    metadata: {
      workflow_id: data.id,
      enabled: data.enabled,
      previous_enabled: existing.enabled,
    },
  });

  return data;
}

export async function deleteWorkflow(id: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("workflows")
    .select("id, name")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(`Failed to load workflow: ${existingError.message}`);
  }

  if (!existing) {
    throw new Error("Workflow not found.");
  }

  const { error } = await supabase
    .from("workflows")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    throw new Error(`Failed to delete workflow: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "WORKFLOW_DELETED",
    title: "Automation deleted",
    description: `${existing.name} was deleted.`,
    metadata: {
      workflow_id: existing.id,
    },
  });

  return existing;
}

export async function getWorkflowRuns(workflowId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: workflow, error: workflowError } = await supabase
    .from("workflows")
    .select("id")
    .eq("id", workflowId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (workflowError) {
    throw new Error(
      `Failed to verify workflow: ${workflowError.message}`,
    );
  }

  if (!workflow) {
    throw new Error("Workflow not found.");
  }

  const { data, error } = await supabase
    .from("workflow_runs")
    .select("*")
    .eq("workflow_id", workflowId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    throw new Error(`Failed to load workflow runs: ${error.message}`);
  }

  return data;
}

export async function toggleWorkflow(
  id: string,
  enabled: boolean,
) {
  return updateWorkflow(id, { enabled });
}

export async function getWorkflowStats() {
  const workflows = await getWorkflows();

  return {
    total: workflows.length,
    enabled: workflows.filter((workflow) => workflow.enabled).length,
    disabled: workflows.filter((workflow) => !workflow.enabled).length,
  };
}

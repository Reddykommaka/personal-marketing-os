import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type ProjectInsert =
  Database["public"]["Tables"]["projects"]["Insert"];

type ProjectUpdate =
  Database["public"]["Tables"]["projects"]["Update"];

type ProjectTaskInsert =
  Database["public"]["Tables"]["project_tasks"]["Insert"];

type ProjectTaskUpdate =
  Database["public"]["Tables"]["project_tasks"]["Update"];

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

async function verifyClient(
  supabase: Awaited<ReturnType<typeof createClient>>,
  clientId: string,
  ownerId: string,
) {
  const { data: client, error } = await supabase
    .from("clients")
    .select("id, name")
    .eq("id", clientId)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to verify client: ${error.message}`);
  }

  if (!client) {
    throw new Error("Client not found.");
  }

  return client;
}

export async function getClientProjects(clientId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  await verifyClient(supabase, clientId, user.id);

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("client_id", clientId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load projects: ${error.message}`);
  }

  return data;
}

export async function getProjectById(projectId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load project: ${error.message}`);
  }

  return data;
}

export async function createProject(
  input: Omit<ProjectInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  if (!input.client_id) {
    throw new Error("A project must belong to a client.");
  }

  const client = await verifyClient(
    supabase,
    input.client_id,
    user.id,
  );

  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      ...input,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create project: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "PROJECT_CREATED",
    title: "Project created",
    description: `${project.name} was created for ${client.name}.`,
    metadata: {
      project_id: project.id,
      client_id: client.id,
    },
  });

  return project;
}

export async function updateProject(
  projectId: string,
  input: Omit<ProjectUpdate, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load project: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Project not found.");
  }

  if (input.client_id !== undefined && input.client_id !== null) {
    await verifyClient(supabase, input.client_id, user.id);
  }

  const { data: project, error } = await supabase
    .from("projects")
    .update(input)
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update project: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "PROJECT_UPDATED",
    title: "Project updated",
    description: `${project.name} was updated.`,
    metadata: {
      project_id: project.id,
      client_id: project.client_id,
    },
  });

  return project;
}

export async function getProjectTasks(projectId: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (projectError) {
    throw new Error(
      `Failed to verify project: ${projectError.message}`,
    );
  }

  if (!project) {
    throw new Error("Project not found.");
  }

  const { data, error } = await supabase
    .from("project_tasks")
    .select("*")
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load project tasks: ${error.message}`);
  }

  return data;
}

export async function createProjectTask(
  input: Omit<ProjectTaskInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, name")
    .eq("id", input.project_id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (projectError) {
    throw new Error(
      `Failed to verify project: ${projectError.message}`,
    );
  }

  if (!project) {
    throw new Error("Project not found.");
  }

  const { data: task, error } = await supabase
    .from("project_tasks")
    .insert({
      ...input,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create task: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "TASK_CREATED",
    title: "Project task created",
    description: `${task.title} was added to ${project.name}.`,
    metadata: {
      project_id: project.id,
      task_id: task.id,
    },
  });

  return task;
}

export async function updateProjectTask(
  taskId: string,
  input: Omit<ProjectTaskUpdate, "owner_id" | "project_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("project_tasks")
    .select("*")
    .eq("id", taskId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load task: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Project task not found.");
  }

  const nextStatus = input.status ?? existing.status;

  const update: ProjectTaskUpdate = {
    ...input,
    completed_at:
      nextStatus === "DONE"
        ? input.completed_at ?? new Date().toISOString()
        : input.completed_at ?? null,
  };

  const { data: task, error } = await supabase
    .from("project_tasks")
    .update(update)
    .eq("id", taskId)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update task: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "TASK_UPDATED",
    title: "Project task updated",
    description: `${task.title} was updated.`,
    metadata: {
      project_id: task.project_id,
      task_id: task.id,
      previous_status: existing.status,
      status: task.status,
    },
  });

  return task;
}

export async function getProjects() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load projects: ${error.message}`);
  }

  return data;
}

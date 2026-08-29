"use server";

import {
  createProject,
  updateProject,
  createProjectTask,
  updateProjectTask,
} from "@/lib/data/projects";

import type { Database } from "@/lib/supabase/database.types";

type ProjectInsert =
  Database["public"]["Tables"]["projects"]["Insert"];

type ProjectUpdate =
  Database["public"]["Tables"]["projects"]["Update"];

type ProjectTaskInsert =
  Database["public"]["Tables"]["project_tasks"]["Insert"];

type ProjectTaskUpdate =
  Database["public"]["Tables"]["project_tasks"]["Update"];

export async function createProjectAction(
  input: Omit<ProjectInsert, "owner_id">,
) {
  return createProject(input);
}

export async function updateProjectAction(
  projectId: string,
  input: Omit<ProjectUpdate, "owner_id">,
) {
  return updateProject(projectId, input);
}

export async function createProjectTaskAction(
  input: Omit<ProjectTaskInsert, "owner_id">,
) {
  return createProjectTask(input);
}

export async function updateProjectTaskAction(
  taskId: string,
  input: Omit<ProjectTaskUpdate, "owner_id" | "project_id">,
) {
  return updateProjectTask(taskId, input);
}

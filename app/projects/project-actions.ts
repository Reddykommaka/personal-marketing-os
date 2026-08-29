"use server";

import {
  createProject,
  updateProject,
  createProjectTask,
  updateProjectTask,
} from "@/lib/data/projects";

export async function createProjectAction(
  input: Parameters<typeof createProject>[0],
) {
  return createProject(input);
}

export async function updateProjectAction(
  projectId: string,
  input: Parameters<typeof updateProject>[1],
) {
  return updateProject(projectId, input);
}

export async function createProjectTaskAction(
  input: Parameters<typeof createProjectTask>[0],
) {
  return createProjectTask(input);
}

export async function updateProjectTaskAction(
  taskId: string,
  input: Parameters<typeof updateProjectTask>[1],
) {
  return updateProjectTask(taskId, input);
}

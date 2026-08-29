"use client";

import { useState, useTransition } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  Plus,
  Save,
} from "lucide-react";

import {
  createProjectTaskAction,
  updateProjectAction,
  updateProjectTaskAction,
} from "@/app/projects/project-actions";

import type { Database } from "@/lib/supabase/database.types";

type Project = Database["public"]["Tables"]["projects"]["Row"];
type Task = Database["public"]["Tables"]["project_tasks"]["Row"];

type ProjectWorkspaceProps = {
  project: Project;
  initialTasks: Task[];
};

const statuses = [
  "ONBOARDING",
  "PLANNING",
  "DESIGN",
  "DEVELOPMENT",
  "REVIEW",
  "DELIVERY",
  "COMPLETED",
  "ON_HOLD",
] as const;

const taskStatuses = ["TODO", "IN_PROGRESS", "DONE", "CANCELLED"] as const;
const priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export function ProjectWorkspace({
  project: initialProject,
  initialTasks,
}: ProjectWorkspaceProps) {
  const [project, setProject] = useState(initialProject);
  const [tasks, setTasks] = useState(initialTasks);

  const [status, setStatus] = useState(project.status);
  const [description, setDescription] = useState(project.description ?? "");
  const [budget, setBudget] = useState(String(project.budget ?? 0));
  const [dueDate, setDueDate] = useState(project.due_date ?? "");

  const [title, setTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [priority, setPriority] =
    useState<(typeof priorities)[number]>("MEDIUM");
  const [taskDueDate, setTaskDueDate] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function saveProject() {
    setError("");
    setMessage("");

    const numericBudget = Number(budget);

    if (!Number.isFinite(numericBudget) || numericBudget < 0) {
      setError("Budget must be a valid non-negative number.");
      return;
    }

    startTransition(async () => {
      try {
        const updated = await updateProjectAction(project.id, {
          status,
          description: description.trim() || null,
          budget: numericBudget,
          due_date: dueDate || null,
        });

        setProject(updated);
        setMessage("Project updated.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update project.",
        );
      }
    });
  }

  function createTask() {
    setError("");
    setMessage("");

    if (!title.trim()) {
      setError("Enter a task title.");
      return;
    }

    startTransition(async () => {
      try {
        const task = await createProjectTaskAction({
          project_id: project.id,
          title: title.trim(),
          description: taskDescription.trim() || null,
          status: "TODO",
          priority,
          due_at: taskDueDate
            ? new Date(`${taskDueDate}T23:59:59`).toISOString()
            : null,
          completed_at: null,
        });

        setTasks((current) => [task, ...current]);
        setTitle("");
        setTaskDescription("");
        setPriority("MEDIUM");
        setTaskDueDate("");
        setMessage("Task created.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to create task.",
        );
      }
    });
  }

  function changeTaskStatus(
    task: Task,
    nextStatus: (typeof taskStatuses)[number],
  ) {
    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const updated = await updateProjectTaskAction(task.id, {
          status: nextStatus,
        });

        setTasks((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );

        setMessage("Task updated.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update task.",
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      {(error || message) && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            error
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {error || message}
        </div>
      )}

      <section className="rounded-xl border border-[var(--line)] p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-medium">Project Details</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Manage delivery status, scope and commercial details.
            </p>
          </div>

          <button
            type="button"
            onClick={saveProject}
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {isPending ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Status
            </label>
            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value as Database["public"]["Enums"]["project_status"],
                )
              }
              disabled={isPending}
              className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Budget (₹)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              disabled={isPending}
              className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--muted)]">
              Due date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              disabled={isPending}
              className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <div className="md:row-span-2">
            <label className="text-xs font-medium text-[var(--muted)]">
              Description
            </label>
            <textarea
              rows={6}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isPending}
              placeholder="Project scope, deliverables and context..."
              className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none focus:border-violet-500"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--line)] p-5">
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-violet-400" />
          <h2 className="font-medium">Add Task</h2>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={isPending}
            placeholder="Task title"
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500 md:col-span-2"
          />

          <select
            value={priority}
            onChange={(event) =>
              setPriority(
                event.target.value as (typeof priorities)[number],
              )
            }
            disabled={isPending}
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            {priorities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={taskDueDate}
            onChange={(event) => setTaskDueDate(event.target.value)}
            disabled={isPending}
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          />

          <textarea
            value={taskDescription}
            onChange={(event) => setTaskDescription(event.target.value)}
            disabled={isPending}
            placeholder="Task description"
            rows={2}
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500 md:col-span-3"
          />

          <button
            type="button"
            onClick={createTask}
            disabled={isPending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--line)] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-medium">Task Board</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Track delivery work from TODO to DONE.
            </p>
          </div>

          <span className="text-xs text-[var(--muted)]">
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-[var(--line)] p-8 text-center">
            <p className="text-sm font-medium">No tasks yet</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Add the first delivery task above.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 xl:grid-cols-4">
            {taskStatuses.map((column) => {
              const columnTasks = tasks.filter(
                (task) => task.status === column,
              );

              return (
                <div
                  key={column}
                  className="rounded-xl border border-[var(--line)] bg-black/5 p-3 dark:bg-white/5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold">{column}</h3>
                    <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] dark:bg-white/5">
                      {columnTasks.length}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {columnTasks.map((task) => (
                      <article
                        key={task.id}
                        className="rounded-lg border border-[var(--line)] bg-[var(--background)] p-3"
                      >
                        <div className="flex gap-2">
                          {task.status === "DONE" ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : task.status === "IN_PROGRESS" ? (
                            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                          )}

                          <div className="min-w-0">
                            <h4 className="text-sm font-medium">
                              {task.title}
                            </h4>

                            {task.description ? (
                              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                                {task.description}
                              </p>
                            ) : null}

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px]">
                                {task.priority}
                              </span>

                              {task.due_at ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] text-[var(--muted)]">
                                  <CalendarDays className="h-3 w-3" />
                                  {new Date(
                                    task.due_at,
                                  ).toLocaleDateString("en-IN")}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3">
                          <select
                            value={task.status}
                            onChange={(event) =>
                              changeTaskStatus(
                                task,
                                event.target.value as (typeof taskStatuses)[number],
                              )
                            }
                            disabled={isPending}
                            className="w-full rounded-md border border-[var(--line)] bg-transparent px-2 py-1.5 text-[10px] outline-none focus:border-violet-500"
                          >
                            {taskStatuses.map((item) => (
                              <option key={item} value={item}>
                                Move to {item}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

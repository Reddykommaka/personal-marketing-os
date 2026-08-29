"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  ArrowRight,
  FolderKanban,
  Plus,
} from "lucide-react";

import { createProjectAction } from "@/app/projects/project-actions";
import type { Database } from "@/lib/supabase/database.types";

type Project = Database["public"]["Tables"]["projects"]["Row"];

type ClientProjectsProps = {
  clientId: string;
  initialProjects: Project[];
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

function statusClass(status: string) {
  if (status === "COMPLETED") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  }

  if (status === "ON_HOLD") {
    return "border-amber-500/30 bg-amber-500/10 text-amber-300";
  }

  return "border-violet-500/30 bg-violet-500/10 text-violet-300";
}

export function ClientProjects({
  clientId,
  initialProjects,
}: ClientProjectsProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] =
    useState<(typeof statuses)[number]>("ONBOARDING");
  const [budget, setBudget] = useState("0");
  const [dueDate, setDueDate] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function create() {
    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Enter a project name.");
      return;
    }

    const numericBudget = Number(budget);

    if (!Number.isFinite(numericBudget) || numericBudget < 0) {
      setError("Budget must be a valid non-negative number.");
      return;
    }

    startTransition(async () => {
      try {
        const project = await createProjectAction({
          client_id: clientId,
          name: name.trim(),
          description: description.trim() || null,
          status,
          start_date: new Date().toISOString().slice(0, 10),
          due_date: dueDate || null,
          budget: numericBudget,
        });

        setProjects((current) => [project, ...current]);
        setName("");
        setDescription("");
        setStatus("ONBOARDING");
        setBudget("0");
        setDueDate("");
        setShowCreate(false);
        setMessage("Project created.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to create project.",
        );
      }
    });
  }

  return (
    <section className="rounded-xl border border-[var(--line)] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-violet-400" />
            <h2 className="font-medium">Projects</h2>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Delivery projects created for this client.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCreate((value) => !value);
            setError("");
            setMessage("");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
        >
          <Plus className="h-3.5 w-3.5" />
          New Project
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {message}
        </div>
      ) : null}

      {showCreate ? (
        <div className="mt-5 rounded-xl border border-[var(--line)] p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Project name
              </label>

              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isPending}
                placeholder="Website redesign"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Status
              </label>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(
                    event.target.value as (typeof statuses)[number],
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

            <div className="md:col-span-2">
              <label className="text-xs font-medium text-[var(--muted)]">
                Description
              </label>

              <textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={isPending}
                placeholder="Scope, deliverables and project context..."
                className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={create}
              disabled={isPending}
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
            >
              {isPending ? "Creating..." : "Create Project"}
            </button>
          </div>
        </div>
      ) : null}

      {projects.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-[var(--line)] p-8 text-center">
          <p className="text-sm font-medium">No projects yet</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Create the first delivery project for this client.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="rounded-xl border border-[var(--line)] p-4 transition hover:bg-black/5 dark:hover:bg-white/5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-medium">
                    {project.name}
                  </div>

                  <span
                    className={`mt-2 inline-flex rounded-full border px-2 py-1 text-[10px] font-medium ${statusClass(
                      project.status,
                    )}`}
                  >
                    {project.status}
                  </span>
                </div>

                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
              </div>

              {project.description ? (
                <p className="mt-3 line-clamp-2 text-xs leading-5 text-[var(--muted)]">
                  {project.description}
                </p>
              ) : null}

              <div className="mt-4 flex items-center justify-between text-xs text-[var(--muted)]">
                <span>
                  ₹{Number(project.budget).toLocaleString("en-IN")}
                </span>

                {project.due_date ? (
                  <span>
                    Due{" "}
                    {new Date(project.due_date).toLocaleDateString(
                      "en-IN",
                    )}
                  </span>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

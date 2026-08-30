"use client";

import { useState, useTransition } from "react";
import {
  Activity,
  CheckCircle2,
  Clock3,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Trash2,
  Workflow,
  Zap,
} from "lucide-react";

import {
  createWorkflowAction,
  deleteWorkflowAction,
  toggleWorkflowAction,
} from "@/app/automations/automation-actions";

import type { Database } from "@/lib/supabase/database.types";

type Automation =
  Database["public"]["Tables"]["workflows"]["Row"];

type AutomationWorkspaceProps = {
  initialWorkflows: Automation[];
};

const triggerTypes = [
  "LEAD_CREATED",
  "LEAD_STATUS_CHANGED",
  "CLIENT_CREATED",
  "PAYMENT_CREATED",
  "CONTENT_CREATED",
  "PROJECT_CREATED",
  "MANUAL",
];

function triggerLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function triggerClass(value: string) {
  switch (value) {
    case "PAYMENT_CREATED":
      return "text-emerald-300 bg-emerald-500/10 border-emerald-500/30";
    case "LEAD_CREATED":
    case "LEAD_STATUS_CHANGED":
      return "text-blue-300 bg-blue-500/10 border-blue-500/30";
    case "CONTENT_CREATED":
      return "text-orange-300 bg-orange-500/10 border-orange-500/30";
    default:
      return "text-violet-300 bg-violet-500/10 border-violet-500/30";
  }
}

export function AutomationWorkspace({
  initialWorkflows,
}: AutomationWorkspaceProps) {
  const [workflows, setWorkflows] = useState(initialWorkflows);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [triggerType, setTriggerType] =
    useState<(typeof triggerTypes)[number]>("LEAD_CREATED");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const enabledCount = workflows.filter(
    (workflow) => workflow.enabled,
  ).length;

  function resetForm() {
    setName("");
    setDescription("");
    setTriggerType("LEAD_CREATED");
  }

  function create() {
    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Enter an automation name.");
      return;
    }

    startTransition(async () => {
      try {
        const workflow = await createWorkflowAction({
          name: name.trim(),
          description: description.trim() || null,
          trigger_type: triggerType,
          trigger_config: {},
          conditions: [],
          actions: [],
          enabled: true,
        });

        setWorkflows((current) => [workflow, ...current]);
        resetForm();
        setShowCreate(false);
        setMessage("Automation created.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to create automation.",
        );
      }
    });
  }

  function toggle(workflow: Automation) {
    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const updated = await toggleWorkflowAction(
          workflow.id,
          !workflow.enabled,
        );

        setWorkflows((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );

        setMessage(
          updated.enabled
            ? "Automation enabled."
            : "Automation paused.",
        );
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update automation.",
        );
      }
    });
  }

  function remove(workflow: Automation) {
    if (
      !window.confirm(
        `Delete "${workflow.name}"? This cannot be undone.`,
      )
    ) {
      return;
    }

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        await deleteWorkflowAction(workflow.id);

        setWorkflows((current) =>
          current.filter((item) => item.id !== workflow.id),
        );

        setMessage("Automation deleted.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to delete automation.",
        );
      }
    });
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-[var(--line)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Workflow className="h-5 w-5 text-violet-400" />
            <h2 className="font-semibold">Automation Engine</h2>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Turn repetitive marketing work into repeatable workflows.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCreate((value) => !value);
            setError("");
            setMessage("");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          New Automation
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--line)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <Workflow className="h-3.5 w-3.5" />
            Total workflows
          </div>
          <div className="mt-2 text-2xl font-semibold">
            {workflows.length}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <Zap className="h-3.5 w-3.5" />
            Active
          </div>
          <div className="mt-2 text-2xl font-semibold">
            {enabledCount}
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <Pause className="h-3.5 w-3.5" />
            Paused
          </div>
          <div className="mt-2 text-2xl font-semibold">
            {workflows.length - enabledCount}
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          {message}
        </div>
      ) : null}

      {showCreate ? (
        <div className="rounded-xl border border-[var(--line)] p-5">
          <h3 className="font-medium">Create automation</h3>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Name
              </label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isPending}
                placeholder="Follow up new leads"
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Trigger
              </label>
              <select
                value={triggerType}
                onChange={(event) =>
                  setTriggerType(
                    event.target.value as (typeof triggerTypes)[number],
                  )
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                {triggerTypes.map((trigger) => (
                  <option key={trigger} value={trigger}>
                    {triggerLabel(trigger)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-medium text-[var(--muted)]">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                disabled={isPending}
                placeholder="Describe what this workflow should accomplish."
                className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowCreate(false);
              }}
              disabled={isPending}
              className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-xs font-medium"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={create}
              disabled={isPending}
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
            >
              {isPending ? "Creating..." : "Create Automation"}
            </button>
          </div>
        </div>
      ) : null}

      <div className="rounded-xl border border-[var(--line)]">
        <div className="border-b border-[var(--line)] p-5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-violet-400" />
            <h3 className="font-medium">Workflows</h3>
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Your automation rules and their current state.
          </p>
        </div>

        {workflows.length === 0 ? (
          <div className="p-10 text-center">
            <Workflow className="mx-auto h-9 w-9 text-[var(--muted)]" />
            <p className="mt-3 text-sm font-medium">
              No automations yet
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Create your first workflow to automate repetitive work.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {workflows.map((workflow) => (
              <article
                key={workflow.id}
                className="p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-medium">
                        {workflow.name}
                      </h4>

                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${workflow.enabled ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-[var(--line)] text-[var(--muted)]"}`}
                      >
                        {workflow.enabled ? "Active" : "Paused"}
                      </span>
                    </div>

                    {workflow.description ? (
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {workflow.description}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggle(workflow)}
                      disabled={isPending}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      {workflow.enabled ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          Enable
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => remove(workflow)}
                      disabled={isPending}
                      aria-label={`Delete ${workflow.name}`}
                      className="grid size-9 place-items-center rounded-lg border border-red-500/20 text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <MoreHorizontal className="h-4 w-4 text-[var(--muted)]" />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${triggerClass(workflow.trigger_type)}`}
                  >
                    <Zap className="h-3 w-3" />
                    {triggerLabel(workflow.trigger_type)}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] text-[var(--muted)]">
                    <Clock3 className="h-3 w-3" />
                    Created{" "}
                    {new Date(
                      workflow.created_at,
                    ).toLocaleDateString("en-IN")}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] text-[var(--muted)]">
                    <CheckCircle2 className="h-3 w-3" />
                    Ready
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

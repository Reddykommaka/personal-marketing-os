"use client";

import { useState, useTransition } from "react";
import {
  BriefcaseBusiness,
  Save,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { createOpportunityAction, updateOpportunityAction } from "@/app/leads/opportunity-actions";
import { convertLeadToClientAction } from "@/app/leads/client-actions";
import type { Database } from "@/lib/supabase/database.types";

type Opportunity =
  Database["public"]["Tables"]["opportunities"]["Row"];

type LeadOpportunityProps = {
  leadId: string;
  initialOpportunities: Opportunity[];
};

const stages = [
  "DISCOVERY",
  "PROPOSAL",
  "NEGOTIATION",
] as const;

export function LeadOpportunity({
  leadId,
  initialOpportunities,
}: LeadOpportunityProps) {
  const [opportunities, setOpportunities] =
    useState(initialOpportunities);

  const [name, setName] = useState("");
  const [stage, setStage] =
    useState<(typeof stages)[number]>("DISCOVERY");
  const [value, setValue] = useState("0");
  const [probability, setProbability] = useState("50");
  const [expectedCloseDate, setExpectedCloseDate] = useState("");
  const [notes, setNotes] = useState("");

  const [editingStage, setEditingStage] =
    useState<(typeof stages)[number]>("DISCOVERY");
  const [editingProbability, setEditingProbability] = useState("50");
  const [editingValue, setEditingValue] = useState("0");
  const [editingNotes, setEditingNotes] = useState("");
  const [editingCloseDate, setEditingCloseDate] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [clientCreated, setClientCreated] = useState(false);

  const currentOpportunity =
    opportunities.find((item) => item.status === "OPEN") ??
    opportunities[0] ??
    null;

  function beginEdit() {
    if (!currentOpportunity) {
      return;
    }

    setEditingStage(
      stages.includes(currentOpportunity.stage as (typeof stages)[number])
        ? (currentOpportunity.stage as (typeof stages)[number])
        : "DISCOVERY",
    );
    setEditingProbability(String(currentOpportunity.probability));
    setEditingValue(String(currentOpportunity.value));
    setEditingNotes(currentOpportunity.notes ?? "");
    setEditingCloseDate(currentOpportunity.expected_close_date ?? "");
    setError("");
    setMessage("");
  }

  function saveOpportunity() {
    if (!currentOpportunity) {
      return;
    }

    setError("");
    setMessage("");

    const numericValue = Number(editingValue);
    const numericProbability = Number(editingProbability);

    if (!Number.isFinite(numericValue) || numericValue < 0) {
      setError("Opportunity value must be a valid non-negative number.");
      return;
    }

    if (
      !Number.isFinite(numericProbability) ||
      numericProbability < 0 ||
      numericProbability > 100
    ) {
      setError("Probability must be between 0 and 100.");
      return;
    }

    startTransition(async () => {
      try {
        const updated = await updateOpportunityAction({
          opportunityId: currentOpportunity.id,
          stage: editingStage,
          value: numericValue,
          probability: numericProbability,
          expected_close_date: editingCloseDate || null,
          notes: editingNotes.trim() || null,
        });

        setOpportunities((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );

        setMessage("Opportunity updated.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update opportunity.",
        );
      }
    });
  }

  function updateOutcome(
    status: "WON" | "LOST" | "ON_HOLD",
  ) {
    if (!currentOpportunity) {
      return;
    }

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const updated = await updateOpportunityAction({
          opportunityId: currentOpportunity.id,
          status,
        });

        setOpportunities((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );

        setMessage(
          status === "WON"
            ? "Opportunity marked won."
            : status === "LOST"
              ? "Opportunity marked lost."
              : "Opportunity placed on hold.",
        );
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update opportunity.",
        );
      }
    });
  }

  function convertToClient() {
    if (!currentOpportunity || currentOpportunity.status !== "WON") {
      return;
    }

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const result = await convertLeadToClientAction(leadId);

        setClientCreated(true);
        setMessage(
          result.created
            ? "Lead converted to client."
            : "This lead is already a client.",
        );
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to convert lead to client.",
        );
      }
    });
  }

  function create() {
    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Enter an opportunity name.");
      return;
    }

    const numericValue = Number(value);
    const numericProbability = Number(probability);

    if (!Number.isFinite(numericValue) || numericValue < 0) {
      setError("Opportunity value must be a valid non-negative number.");
      return;
    }

    if (
      !Number.isFinite(numericProbability) ||
      numericProbability < 0 ||
      numericProbability > 100
    ) {
      setError("Probability must be between 0 and 100.");
      return;
    }

    startTransition(async () => {
      try {
        const result = await createOpportunityAction({
          lead_id: leadId,
          name: name.trim(),
          status: "OPEN",
          stage,
          value: numericValue,
          probability: numericProbability,
          expected_close_date: expectedCloseDate || null,
          notes: notes.trim() || null,
        });

        if (
          !opportunities.some(
            (item) => item.id === result.opportunity.id,
          )
        ) {
          setOpportunities((current) => [
            result.opportunity,
            ...current,
          ]);
        }

        setMessage(
          result.created
            ? "Opportunity created."
            : "An open opportunity already exists for this lead.",
        );

        if (result.created) {
          setName("");
          setValue("0");
          setProbability("50");
          setExpectedCloseDate("");
          setNotes("");
        }
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to create opportunity.",
        );
      }
    });
  }

  return (
    <section className="rounded-xl border border-[var(--line)] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4 text-emerald-400" />
            <h3 className="font-medium">Opportunity</h3>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Turn a qualified lead into a tracked sales opportunity.
          </p>
        </div>
      </div>

      {currentOpportunity ? (
        <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Open opportunity
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-xs text-[var(--muted)]">Name</div>
              <div className="mt-1 text-sm font-medium">
                {currentOpportunity.name}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--muted)]">Stage</div>
              <div className="mt-1 text-sm font-medium">
                {currentOpportunity.stage}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--muted)]">Value</div>
              <div className="mt-1 text-sm font-medium">
                ₹{currentOpportunity.value.toLocaleString("en-IN")}
              </div>
            </div>

            <div>
              <div className="text-xs text-[var(--muted)]">
                Probability
              </div>
              <div className="mt-1 text-sm font-medium">
                {currentOpportunity.probability}%
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={beginEdit}
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-medium transition hover:bg-black/5 disabled:opacity-60 dark:hover:bg-white/5"
            >
              <Save className="h-3.5 w-3.5" />
              Edit Opportunity
            </button>

            <button
              type="button"
              onClick={() => updateOutcome("WON")}
              disabled={isPending}
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 disabled:opacity-60"
            >
              Mark Won
            </button>

            <button
              type="button"
              onClick={() => updateOutcome("LOST")}
              disabled={isPending}
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 disabled:opacity-60"
            >
              Mark Lost
            </button>

            <button
              type="button"
              onClick={() => updateOutcome("ON_HOLD")}
              disabled={isPending}
              className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300 disabled:opacity-60"
            >
              Hold
            </button>

            {currentOpportunity.status === "WON" ? (
              <button
                type="button"
                onClick={convertToClient}
                disabled={isPending || clientCreated}
                className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {clientCreated ? "Client Created" : "Convert to Client"}
              </button>
            ) : null}
          </div>

          <div className="mt-4 grid gap-4 rounded-xl border border-[var(--line)] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="edit-opportunity-stage"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Stage
              </label>
              <select
                id="edit-opportunity-stage"
                value={editingStage}
                onFocus={beginEdit}
                onChange={(event) =>
                  setEditingStage(
                    event.target.value as (typeof stages)[number],
                  )
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                {stages.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-opportunity-value"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Value (₹)
              </label>
              <input
                id="edit-opportunity-value"
                type="number"
                min="0"
                step="100"
                value={editingValue}
                onFocus={beginEdit}
                onChange={(event) => setEditingValue(event.target.value)}
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label
                htmlFor="edit-opportunity-probability"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Probability (%)
              </label>
              <input
                id="edit-opportunity-probability"
                type="number"
                min="0"
                max="100"
                value={editingProbability}
                onFocus={beginEdit}
                onChange={(event) =>
                  setEditingProbability(event.target.value)
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label
                htmlFor="edit-opportunity-close-date"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Expected close
              </label>
              <input
                id="edit-opportunity-close-date"
                type="date"
                value={editingCloseDate}
                onFocus={beginEdit}
                onChange={(event) =>
                  setEditingCloseDate(event.target.value)
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label
                htmlFor="edit-opportunity-notes"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Notes
              </label>
              <textarea
                id="edit-opportunity-notes"
                rows={3}
                value={editingNotes}
                onFocus={beginEdit}
                onChange={(event) => setEditingNotes(event.target.value)}
                disabled={isPending}
                className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none placeholder:text-[var(--muted)] focus:border-violet-500"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <button
                type="button"
                onClick={saveOpportunity}
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-4">
          <div>
            <label
              htmlFor="opportunity-name"
              className="text-xs font-medium text-[var(--muted)]"
            >
              Opportunity name
            </label>

            <input
              id="opportunity-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={isPending}
              placeholder="Website redesign project"
              className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="opportunity-stage"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Stage
              </label>

              <select
                id="opportunity-stage"
                value={stage}
                onChange={(event) =>
                  setStage(
                    event.target.value as (typeof stages)[number],
                  )
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                {stages.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="opportunity-value"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Value (₹)
              </label>

              <input
                id="opportunity-value"
                type="number"
                min="0"
                step="100"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label
                htmlFor="opportunity-probability"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Probability (%)
              </label>

              <input
                id="opportunity-probability"
                type="number"
                min="0"
                max="100"
                value={probability}
                onChange={(event) =>
                  setProbability(event.target.value)
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label
                htmlFor="expected-close-date"
                className="text-xs font-medium text-[var(--muted)]"
              >
                Expected close
              </label>

              <input
                id="expected-close-date"
                type="date"
                value={expectedCloseDate}
                onChange={(event) =>
                  setExpectedCloseDate(event.target.value)
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="opportunity-notes"
              className="text-xs font-medium text-[var(--muted)]"
            >
              Notes
            </label>

            <textarea
              id="opportunity-notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              disabled={isPending}
              placeholder="Scope, budget, buying context, next steps..."
              className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none placeholder:text-[var(--muted)] focus:border-violet-500"
            />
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

          <div className="flex justify-end">
            <button
              type="button"
              onClick={create}
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {isPending
                ? "Creating..."
                : "Create Opportunity"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

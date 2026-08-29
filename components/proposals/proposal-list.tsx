"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  ArrowRight,
  FileText,
  Plus,
} from "lucide-react";

import { createProposalAction } from "@/app/proposals/proposal-actions";
import type { Database } from "@/lib/supabase/database.types";

type Proposal = Database["public"]["Tables"]["proposals"]["Row"];

type Lead = {
  id: string;
  name: string;
  company_name: string | null;
  email: string | null;
};

type ProposalListProps = {
  initialProposals: Proposal[];
  leads: Lead[];
};

const statuses = [
  "DRAFT",
  "SENT",
  "ACCEPTED",
  "REJECTED",
] as const;

function statusClass(status: string) {
  switch (status) {
    case "ACCEPTED":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "SENT":
      return "border-blue-500/30 bg-blue-500/10 text-blue-300";
    case "REJECTED":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    default:
      return "border-[var(--line)] bg-black/5 text-[var(--muted)] dark:bg-white/5";
  }
}

export function ProposalList({
  initialProposals,
  leads,
}: ProposalListProps) {
  const [proposals, setProposals] = useState(initialProposals);
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState("");
  const [leadId, setLeadId] = useState("");
  const [pricing, setPricing] = useState("0");
  const [problem, setProblem] = useState("");
  const [goals, setGoals] = useState("");
  const [proposedSolution, setProposedSolution] = useState("");
  const [scope, setScope] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [timeline, setTimeline] = useState("");
  const [terms, setTerms] = useState("");
  const [nextSteps, setNextSteps] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function create() {
    setError("");
    setMessage("");

    if (!title.trim()) {
      setError("Enter a proposal title.");
      return;
    }

    if (!leadId.trim()) {
      setError("Enter the lead ID for this proposal.");
      return;
    }

    const numericPricing = Number(pricing);

    if (!Number.isFinite(numericPricing) || numericPricing < 0) {
      setError("Pricing must be a valid non-negative number.");
      return;
    }

    const deliverableList = deliverables
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    startTransition(async () => {
      try {
        const proposal = await createProposalAction({
          title: title.trim(),
          lead_id: leadId.trim(),
          status: "DRAFT",
          problem: problem.trim() || null,
          goals: goals.trim() || null,
          proposed_solution: proposedSolution.trim() || null,
          scope: scope.trim() || null,
          deliverables: deliverableList,
          timeline: timeline.trim() || null,
          pricing: numericPricing,
          terms: terms.trim() || null,
          next_steps: nextSteps.trim() || null,
        });

        setProposals((current) => [proposal, ...current]);

        setTitle("");
        setLeadId("");
        setPricing("0");
        setProblem("");
        setGoals("");
        setProposedSolution("");
        setScope("");
        setDeliverables("");
        setTimeline("");
        setTerms("");
        setNextSteps("");
        setShowCreate(false);
        setMessage("Proposal created.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to create proposal.",
        );
      }
    });
  }

  return (
    <section className="rounded-xl border border-[var(--line)]">
      <div className="flex flex-col gap-3 border-b border-[var(--line)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-orange-400" />
            <h2 className="font-medium">Proposals</h2>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Create and manage commercial proposals.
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
          New Proposal
        </button>
      </div>

      <div className="p-5">
        {error ? (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            {message}
          </div>
        ) : null}

        {showCreate ? (
          <div className="mb-5 rounded-xl border border-[var(--line)] p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Proposal title
                </label>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  disabled={isPending}
                  placeholder="Website Growth Proposal"
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Lead ID
                </label>
                <input
                  value={leadId}
                  onChange={(event) => setLeadId(event.target.value)}
                  disabled={isPending}
                  placeholder="Lead UUID"
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Pricing (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={pricing}
                  onChange={(event) => setPricing(event.target.value)}
                  disabled={isPending}
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Timeline
                </label>
                <input
                  value={timeline}
                  onChange={(event) => setTimeline(event.target.value)}
                  disabled={isPending}
                  placeholder="4–6 weeks"
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              {[
                ["Problem", problem, setProblem],
                ["Goals", goals, setGoals],
                ["Proposed solution", proposedSolution, setProposedSolution],
                ["Scope", scope, setScope],
                ["Terms", terms, setTerms],
                ["Next steps", nextSteps, setNextSteps],
              ].map(([label, value, setter]) => (
                <div key={label as string} className="md:col-span-2">
                  <label className="text-xs font-medium text-[var(--muted)]">
                    {label as string}
                  </label>

                  <textarea
                    rows={3}
                    value={value as string}
                    onChange={(event) =>
                      (setter as (value: string) => void)(
                        event.target.value,
                      )
                    }
                    disabled={isPending}
                    className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none focus:border-violet-500"
                  />
                </div>
              ))}

              <div className="md:col-span-2">
                <label className="text-xs font-medium text-[var(--muted)]">
                  Deliverables
                </label>

                <textarea
                  rows={4}
                  value={deliverables}
                  onChange={(event) => setDeliverables(event.target.value)}
                  disabled={isPending}
                  placeholder={"Homepage redesign\nConversion funnel\nAnalytics setup"}
                  className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none focus:border-violet-500"
                />

                <p className="mt-1 text-[10px] text-[var(--muted)]">
                  Enter one deliverable per line.
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={create}
                disabled={isPending}
                className="rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
              >
                {isPending ? "Creating..." : "Create Proposal"}
              </button>
            </div>
          </div>
        ) : null}

        {proposals.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--line)] p-8 text-center">
            <p className="text-sm font-medium">No proposals yet</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Create a proposal for a qualified lead.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {proposals.map((proposal) => (
              <Link
                key={proposal.id}
                href={`/proposals/${proposal.id}`}
                className="flex flex-col gap-3 py-4 transition hover:bg-black/5 dark:hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between sm:px-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {proposal.title}
                  </div>

                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {proposal.lead_id || "No lead linked"}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClass(
                      proposal.status,
                    )}`}
                  >
                    {proposal.status}
                  </span>

                  <span className="text-sm font-semibold">
                    ₹{Number(proposal.pricing).toLocaleString("en-IN")}
                  </span>

                  <ArrowRight className="h-4 w-4 text-[var(--muted)]" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

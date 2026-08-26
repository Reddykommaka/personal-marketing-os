"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import type { Database } from "@/lib/supabase/database.types";
import { LeadForm } from "@/components/leads/lead-form";
import { createLeadAction } from "@/app/leads/actions";
import { findLeadDuplicates } from "@/lib/scoring/lead-duplicates";

type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];

type LeadRecord = {
  id: string;
  name: string;
  company_name: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  industry: string | null;
  business_type: string | null;
  source_id: string | null;
  services_potentially_needed: string[];
  notes: string | null;
  status: Database["public"]["Enums"]["lead_status"];
  priority: Database["public"]["Enums"]["lead_priority"];
  lead_score: number;
  opportunity_score: number;
  opportunity_temperature: Database["public"]["Enums"]["opportunity_temperature"];
  created_at: string;
  last_contacted_at: string | null;
  next_followup_at: string | null;
};

type LeadSource = {
  id: string;
  name: string;
  description: string | null;
};

type LeadsWorkspaceProps = {
  leads: LeadRecord[];
  sources: LeadSource[];
};

export function LeadsWorkspace({
  leads,
  sources,
}: LeadsWorkspaceProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  const [pendingInput, setPendingInput] =
    useState<Omit<LeadInsert, "owner_id"> | null>(null);
  const [isRefreshing, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function create(input: Omit<LeadInsert, "owner_id">) {
    setError("");

    const duplicates = findLeadDuplicates(
      {
        name: input.name,
        company_name: input.company_name ?? null,
        email: input.email ?? null,
        phone: input.phone ?? null,
        website: input.website ?? null,
      },
      leads,
    );

    if (duplicates.length > 0) {
      setPendingInput(input);
      setDuplicateWarning(true);
      return;
    }

    await persistLead(input);
  }

  async function persistLead(input: Omit<LeadInsert, "owner_id">) {
    try {
      await createLeadAction(input);

      setPendingInput(null);
      setDuplicateWarning(false);
      setOpen(false);

      startTransition(() => {
        router.refresh();
      });
    } catch (value) {
      setError(
        value instanceof Error ? value.message : "Failed to create lead.",
      );
    }
  }

  async function confirmDuplicate() {
    if (!pendingInput) {
      return;
    }

    await persistLead(pendingInput);
  }

  function cancelDuplicate() {
    setPendingInput(null);
    setDuplicateWarning(false);
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setError("");
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          Add Lead
        </button>

        {isRefreshing ? (
          <span className="text-xs text-[var(--muted)]">Refreshing...</span>
        ) : null}
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 md:p-8">
          <div className="my-4 w-full max-w-3xl rounded-2xl border border-[var(--line)] bg-[var(--background)] p-5 shadow-2xl md:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">Add Lead</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Add and qualify a new prospect.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close add lead form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <LeadForm
              sources={sources}
              onSubmit={create}
              onCancel={() => setOpen(false)}
            />
          </div>
        </div>
      ) : null}

      {duplicateWarning && pendingInput ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--line)] bg-[var(--background)] p-6 shadow-2xl">
            <h3 className="text-lg font-semibold">
              Potential duplicate detected
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              A lead with matching contact or company information already
              exists. Review the existing record before continuing.
            </p>

            <div className="mt-5 space-y-2 rounded-lg border border-[var(--line)] p-4">
              {findLeadDuplicates(
                {
                  name: pendingInput.name,
                  company_name: pendingInput.company_name ?? null,
                  email: pendingInput.email ?? null,
                  phone: pendingInput.phone ?? null,
                  website: pendingInput.website ?? null,
                },
                leads,
              ).map((match) => (
                <div key={match.lead.id} className="text-sm">
                  <div className="font-medium">{match.lead.name}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {match.lead.company_name ?? "No company"}
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">
                    Matching: {match.matches.join(", ")}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelDuplicate}
                className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-medium"
              >
                Review / Cancel
              </button>

              <button
                type="button"
                onClick={confirmDuplicate}
                className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Create Anyway
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

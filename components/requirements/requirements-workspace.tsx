"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Search,
} from "lucide-react";
import { updateRequirementsWorkspaceAction } from "@/app/requirements/requirements-actions";
import type { Database } from "@/lib/supabase/database.types";

type Requirement =
  Database["public"]["Tables"]["requirements"]["Row"];

type RequirementsWorkspaceProps = {
  initialRequirements: Requirement[];
};

function list(value: string[]) {
  return value.length ? value.join(", ") : "—";
}

export function RequirementsWorkspace({
  initialRequirements,
}: RequirementsWorkspaceProps) {
  const [requirements, setRequirements] =
    useState(initialRequirements);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Requirement | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) return requirements;

    return requirements.filter((item) =>
      [
        item.business_goal,
        item.problem,
        item.desired_outcome,
        item.budget,
        item.timeline,
        item.target_audience,
        item.technical_requirements,
        item.content_requirements,
        item.design_requirements,
        item.special_instructions,
        ...item.services_required,
        ...item.competitors,
        ...item.existing_tools,
        ...item.required_integrations,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [query, requirements]);

  function updateField(
    field: keyof Requirement,
    value: string,
  ) {
    if (!selected) return;

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const updated =
          await updateRequirementsWorkspaceAction(
            selected.id,
            {
              [field]: value.trim() || null,
            },
          );

        setRequirements((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );

        setSelected(updated);
        setMessage("Requirements updated.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update requirements.",
        );
      }
    });
  }

  return (
    <main className="min-h-screen bg-[var(--background)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-400" />
              <h1 className="text-2xl font-semibold">
                Requirements
              </h1>
            </div>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Centralized discovery requirements across your
              pipeline.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--line)] px-4 py-3">
              <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
                Total
              </div>
              <div className="mt-1 text-xl font-semibold">
                {requirements.length}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] px-4 py-3">
              <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
                AI structured
              </div>
              <div className="mt-1 text-xl font-semibold">
                {
                  requirements.filter(
                    (item) => item.structured_by_ai,
                  ).length
                }
              </div>
            </div>
          </div>
        </header>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2">
          <Search className="h-4 w-4 text-[var(--muted)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search requirements..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {message ? (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            {message}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
          <section className="overflow-hidden rounded-xl border border-[var(--line)]">
            {filtered.length === 0 ? (
              <div className="p-12 text-center">
                <ClipboardList className="mx-auto h-8 w-8 text-[var(--muted)]" />
                <p className="mt-3 text-sm font-medium">
                  No requirements found
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Capture requirements from a lead to see them here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setError("");
                      setMessage("");
                    }}
                    className={`w-full p-5 text-left transition hover:bg-black/5 dark:hover:bg-white/5 ${
                      selected?.id === item.id
                        ? "bg-violet-500/10"
                        : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold">
                            {item.business_goal ||
                              item.desired_outcome ||
                              "Discovery requirements"}
                          </span>

                          {item.structured_by_ai ? (
                            <span className="shrink-0 rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[9px] text-violet-300">
                              AI
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1 line-clamp-2 text-xs text-[var(--muted)]">
                          {item.problem ||
                            item.desired_outcome ||
                            "No problem statement recorded."}
                        </p>
                      </div>

                      <span className="shrink-0 text-[10px] text-[var(--muted)]">
                        {new Date(
                          item.updated_at,
                        ).toLocaleDateString("en-IN")}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.services_required
                        .slice(0, 4)
                        .map((service) => (
                          <span
                            key={service}
                            className="rounded-full border border-[var(--line)] px-2 py-1 text-[10px] text-[var(--muted)]"
                          >
                            {service}
                          </span>
                        ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <aside className="rounded-xl border border-[var(--line)] p-5">
            {!selected ? (
              <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <ClipboardList className="h-8 w-8 text-[var(--muted)]" />
                <p className="mt-3 text-sm font-medium">
                  Select requirements
                </p>
                <p className="mt-1 max-w-xs text-xs text-[var(--muted)]">
                  Select a discovery record to inspect its details.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">
                      Requirement details
                    </h2>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Updated{" "}
                      {new Date(
                        selected.updated_at,
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {selected.structured_by_ai ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : null}
                </div>

                <div className="mt-5 space-y-4">
                  <Detail label="Business goal" value={selected.business_goal} />
                  <Detail label="Problem" value={selected.problem} />
                  <Detail label="Desired outcome" value={selected.desired_outcome} />
                  <Detail label="Services" value={list(selected.services_required)} />
                  <Detail label="Budget" value={selected.budget} />
                  <Detail label="Timeline" value={selected.timeline} />
                  <Detail label="Target audience" value={selected.target_audience} />
                  <Detail label="Competitors" value={list(selected.competitors)} />
                  <Detail label="Existing tools" value={list(selected.existing_tools)} />
                  <Detail label="Integrations" value={list(selected.required_integrations)} />
                  <Detail label="Technical requirements" value={selected.technical_requirements} />
                  <Detail label="Content requirements" value={selected.content_requirements} />
                  <Detail label="Design requirements" value={selected.design_requirements} />
                  <Detail label="Missing information" value={list(selected.missing_information)} />

                  {selected.lead_id ? (
                    <Link
                      href={`/leads/${selected.lead_id}`}
                      className="inline-flex rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                    >
                      Open Lead
                    </Link>
                  ) : null}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div>
      <div className="text-[10px] font-medium uppercase tracking-wide text-[var(--muted)]">
        {label}
      </div>
      <div className="mt-1 whitespace-pre-wrap text-sm leading-6">
        {value || "—"}
      </div>
    </div>
  );
}

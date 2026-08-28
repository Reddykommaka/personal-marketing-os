"use client";

import {
  CalendarDays,
  ChevronRight,
  Flame,
} from "lucide-react";
import type { Database } from "@/lib/supabase/database.types";

type Opportunity =
  Database["public"]["Tables"]["opportunities"]["Row"];

type PipelineOpportunity = Opportunity & {
  lead?: {
    id: string;
    name: string;
    company_name: string | null;
    priority: Database["public"]["Enums"]["lead_priority"];
    opportunity_temperature:
      Database["public"]["Enums"]["opportunity_temperature"];
    email: string | null;
    phone: string | null;
  } | null;
};

type PipelineCardProps = {
  opportunity: PipelineOpportunity;
  onClick: () => void;
};

function formatCurrency(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function PipelineCard({
  opportunity,
  onClick,
}: PipelineCardProps) {
  const lead = opportunity.lead;

  const weightedValue =
    Number(opportunity.value || 0) *
    (Number(opportunity.probability || 0) / 100);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 text-left transition hover:-translate-y-0.5 hover:border-violet-500/40 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">
            {opportunity.name}
          </div>

          <div className="mt-1 truncate text-xs text-[var(--muted)]">
            {lead?.company_name || lead?.name || "Unknown lead"}
          </div>
        </div>

        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">
            {formatCurrency(Number(opportunity.value || 0))}
          </div>

          <div className="mt-0.5 text-[11px] text-[var(--muted)]">
            Weighted {formatCurrency(weightedValue)}
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm font-semibold">
            {opportunity.probability}%
          </div>

          <div className="text-[10px] text-[var(--muted)]">
            probability
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {lead?.opportunity_temperature ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/10 px-2 py-1 text-[10px] text-orange-300">
            <Flame className="h-3 w-3" />
            {lead.opportunity_temperature}
          </span>
        ) : null}

        {opportunity.expected_close_date ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-2 py-1 text-[10px] text-[var(--muted)]">
            <CalendarDays className="h-3 w-3" />
            {new Date(
              opportunity.expected_close_date,
            ).toLocaleDateString("en-IN")}
          </span>
        ) : null}
      </div>
    </button>
  );
}

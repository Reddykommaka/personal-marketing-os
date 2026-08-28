"use client";

import { useState, useTransition } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { movePipelineOpportunityAction } from "@/app/leads/pipeline/pipeline-actions";
import { PipelineCard } from "@/components/leads/pipeline-card";

const stages = [
  "DISCOVERY",
  "PROPOSAL",
  "NEGOTIATION",
] as const;

type Stage = (typeof stages)[number];

type Opportunity = Parameters<
  typeof PipelineCard
>[0]["opportunity"];

type PipelineBoardProps = {
  initialOpportunities: Opportunity[];
};

function stageLabel(stage: string) {
  return stage.charAt(0) + stage.slice(1).toLowerCase();
}

export function PipelineBoard({
  initialOpportunities,
}: PipelineBoardProps) {
  const [opportunities, setOpportunities] = useState(
    initialOpportunities,
  );

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function moveOpportunity(
    opportunity: Opportunity,
    stage: Stage,
  ) {
    if (opportunity.stage === stage) {
      return;
    }

    setError("");

    startTransition(async () => {
      try {
        const updated = await movePipelineOpportunityAction(
          opportunity.id,
          stage,
        );

        setOpportunities((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to move opportunity.",
        );
      }
    });
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-3">
        {stages.map((stage) => {
          const items = opportunities.filter(
            (item) =>
              item.status === "OPEN" &&
              item.stage === stage,
          );

          const stageValue = items.reduce(
            (sum, item) => sum + Number(item.value || 0),
            0,
          );

          return (
            <section
              key={stage}
              className="min-w-0 rounded-2xl border border-[var(--line)] bg-black/[0.02] p-3 dark:bg-white/[0.02]"
            >
              <div className="mb-3 flex items-center justify-between gap-3 px-1">
                <div>
                  <h3 className="text-sm font-semibold">
                    {stageLabel(stage)}
                  </h3>

                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {items.length} opportunities · ₹
                    {stageValue.toLocaleString("en-IN")}
                  </p>
                </div>

                <ChevronDown className="h-4 w-4 text-[var(--muted)]" />
              </div>

              <div className="space-y-3">
                {items.map((opportunity) => (
                  <PipelineCard
                    key={opportunity.id}
                    opportunity={opportunity}
                    onClick={() => {}}
                  />
                ))}

                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--line)] p-7 text-center text-xs text-[var(--muted)]">
                    No opportunities
                  </div>
                ) : null}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {stages
                  .filter((item) => item !== stage)
                  .map((target) => (
                    <button
                      key={target}
                      type="button"
                      disabled={isPending}
                      onClick={() => {
                        const first = items[0];

                        if (first) {
                          moveOpportunity(first, target);
                        }
                      }}
                      className="rounded-lg border border-[var(--line)] px-2 py-2 text-[10px] text-[var(--muted)] hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/5"
                    >
                      Move first → {stageLabel(target)}
                    </button>
                  ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

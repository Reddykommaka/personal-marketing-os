"use client";

import { CalendarClock, CheckCircle2 } from "lucide-react";

type Followup = {
  id: string;
  next_contact_at: string;
  followup_count: number;
  response: string | null;
  status: string;
  priority: string;
};

type LeadFollowupProps = {
  followup: Followup | null;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function LeadFollowup({ followup }: LeadFollowupProps) {
  if (!followup) {
    return (
      <section className="rounded-xl border border-dashed border-[var(--line)] p-5">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-[var(--muted)]" />
          <h3 className="font-medium">Follow-up</h3>
        </div>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Generate outreach to schedule the first follow-up.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-[var(--line)] p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-violet-400" />
            <h3 className="font-medium">Next Follow-up</h3>
          </div>

          <div className="mt-2 text-lg font-semibold">
            {formatDate(followup.next_contact_at)}
          </div>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Follow-up #{followup.followup_count + 1}
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {followup.status}
        </span>
      </div>

      {followup.response ? (
        <div className="mt-4 rounded-lg bg-black/5 p-3 dark:bg-white/5">
          <div className="text-xs text-[var(--muted)]">Latest response</div>
          <p className="mt-1 text-sm">{followup.response}</p>
        </div>
      ) : null}
    </section>
  );
}

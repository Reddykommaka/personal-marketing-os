import {
  Activity,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Sparkles,
  Trophy,
} from "lucide-react";

type ActivityRecord = {
  id: string;
  type: string;
  title: string;
  description: string | null;
  created_at: string;
};

type LeadActivityTimelineProps = {
  activities: ActivityRecord[];
};

function activityIcon(type: string) {
  switch (type) {
    case "LEAD_ANALYZED":
      return <Sparkles className="h-4 w-4" />;
    case "OUTREACH_GENERATED":
    case "OUTREACH_APPROVED":
    case "OUTREACH_SENT":
      return <MessageSquare className="h-4 w-4" />;
    case "FOLLOWUP_SCHEDULED":
      return <CheckCircle2 className="h-4 w-4" />;
    case "OPPORTUNITY_CREATED":
    case "OPPORTUNITY_UPDATED":
      return <BriefcaseBusiness className="h-4 w-4" />;
    case "REQUIREMENTS_CREATED":
    case "REQUIREMENTS_UPDATED":
      return <ClipboardList className="h-4 w-4" />;
    case "CLIENT_CREATED":
      return <Trophy className="h-4 w-4" />;
    case "RESPONSE_RECEIVED":
      return <MessageSquare className="h-4 w-4" />;
    default:
      return <Activity className="h-4 w-4" />;
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function LeadActivityTimeline({
  activities,
}: LeadActivityTimelineProps) {
  return (
    <section className="rounded-xl border border-[var(--line)] p-5">
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-violet-400" />
        <h3 className="font-medium">Activity Timeline</h3>
      </div>

      {activities.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-[var(--line)] p-6 text-center">
          <p className="text-sm font-medium">No activity yet</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Lead actions will appear here as the workflow progresses.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {activities.map((item) => (
            <div key={item.id} className="flex gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-black/5 text-violet-400 dark:bg-white/5">
                {activityIcon(item.type)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h4 className="text-sm font-medium">{item.title}</h4>

                  <time
                    dateTime={item.created_at}
                    className="text-xs text-[var(--muted)]"
                  >
                    {formatDate(item.created_at)}
                  </time>
                </div>

                {item.description ? (
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                    {item.description}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

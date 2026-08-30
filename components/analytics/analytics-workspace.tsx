"use client";

import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  DollarSign,
  FileText,
  Megaphone,
  Target,
  TrendingUp,
  Users,
  Workflow,
} from "lucide-react";

type Analytics = {
  overview: {
    leads: number;
    qualifiedLeads: number;
    opportunities: number;
    pipelineValue: number;
    wonValue: number;
    revenue: number;
    conversionRate: number;
  };
  funnel: {
    leads: number;
    qualified: number;
    opportunities: number;
    proposals: number;
    accepted: number;
    won: number;
  };
  revenue: {
    total: number;
    pipelineValue: number;
    proposalValue: number;
    acceptedProposalValue: number;
    wonValue: number;
    payments: number;
  };
  marketing: {
    content: number;
    publishedContent: number;
    outreach: number;
    approvedOutreach: number;
    sentOutreach: number;
  };
  operations: {
    projects: number;
    activeProjects: number;
    workflowRuns: number;
    successfulWorkflowRuns: number;
    activities: number;
  };
  recentActivity: Array<{
    id: string;
    type: string;
    title: string;
    description: string | null;
    created_at: string;
  }>;
  distributions: {
    leadsByStatus: Array<{
      status: string;
      count: number;
    }>;
    contentByChannel: Array<{
      channel: string;
      count: number;
    }>;
  };
};

type AnalyticsWorkspaceProps = {
  initialAnalytics: Analytics;
};

function currency(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function percentage(value: number) {
  return `${Number(value).toFixed(1)}%`;
}

function MetricCard({
  label,
  value,
  icon: Icon,
  detail,
}: {
  label: string;
  value: string;
  icon: typeof Users;
  detail?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5">
      <div className="flex items-center justify-between">
        <div className="grid size-9 place-items-center rounded-xl bg-violet-500/10 text-violet-300">
          <Icon className="h-4 w-4" />
        </div>
        <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" />
      </div>

      <div className="mt-5 text-xs text-[var(--muted)]">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>

      {detail ? (
        <div className="mt-2 text-xs text-[var(--muted)]">{detail}</div>
      ) : null}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description ? (
          <p className="mt-1 text-xs text-[var(--muted)]">{description}</p>
        ) : null}
      </div>

      <div className="mt-5">{children}</div>
    </section>
  );
}

export function AnalyticsWorkspace({
  initialAnalytics,
}: AnalyticsWorkspaceProps) {
  const analytics = initialAnalytics;

  const funnel = [
    ["Leads", analytics.funnel.leads],
    ["Qualified", analytics.funnel.qualified],
    ["Opportunities", analytics.funnel.opportunities],
    ["Proposals", analytics.funnel.proposals],
    ["Accepted", analytics.funnel.accepted],
    ["Won", analytics.funnel.won],
  ] as const;

  const maxFunnel = Math.max(...funnel.map(([, value]) => value), 1);

  const maxLeadStatus = Math.max(
    ...analytics.distributions.leadsByStatus.map((item) => item.count),
    1,
  );

  const maxContentChannel = Math.max(
    ...analytics.distributions.contentByChannel.map((item) => item.count),
    1,
  );

  return (
    <main className="min-h-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-violet-300">
              <TrendingUp className="h-4 w-4" />
              Intelligence
            </div>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Analytics
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
              A live view of your sales, marketing, revenue, and operating
              activity.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--line)] px-3 py-2 text-xs text-[var(--muted)]">
            Workspace analytics
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total leads"
            value={analytics.overview.leads.toLocaleString("en-IN")}
            icon={Users}
            detail={`${analytics.overview.qualifiedLeads} qualified`}
          />

          <MetricCard
            label="Pipeline value"
            value={currency(analytics.overview.pipelineValue)}
            icon={Target}
            detail={`${analytics.overview.opportunities} opportunities`}
          />

          <MetricCard
            label="Won value"
            value={currency(analytics.overview.wonValue)}
            icon={CheckCircle2}
            detail={`${percentage(analytics.overview.conversionRate)} conversion`}
          />

          <MetricCard
            label="Revenue"
            value={currency(analytics.overview.revenue)}
            icon={DollarSign}
            detail={`${analytics.revenue.payments} successful payments`}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <Section
            title="Sales funnel"
            description="Movement from lead acquisition to closed business."
          >
            <div className="space-y-4">
              {funnel.map(([label, value]) => (
                <div key={label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span>{label}</span>
                    <span className="font-medium">
                      {value.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                    <div
                      className="h-full rounded-full bg-violet-500 transition-all"
                      style={{
                        width: `${Math.max((value / maxFunnel) * 100, value ? 4 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section
            title="Revenue"
            description="Commercial value across your pipeline."
          >
            <div className="space-y-3">
              {[
                ["Pipeline", analytics.revenue.pipelineValue],
                ["Proposals", analytics.revenue.proposalValue],
                ["Accepted", analytics.revenue.acceptedProposalValue],
                ["Won", analytics.revenue.wonValue],
                ["Collected", analytics.revenue.total],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-xl border border-[var(--line)] px-3 py-2.5"
                >
                  <span className="text-xs text-[var(--muted)]">{label}</span>
                  <span className="text-sm font-semibold">
                    {currency(Number(value))}
                  </span>
                </div>
              ))}
            </div>
          </Section>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Section
            title="Marketing"
            description="Content and outreach activity."
          >
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: "Content",
                  value: analytics.marketing.content,
                  Icon: FileText,
                },
                {
                  label: "Published",
                  value: analytics.marketing.publishedContent,
                  Icon: CheckCircle2,
                },
                {
                  label: "Outreach",
                  value: analytics.marketing.outreach,
                  Icon: Megaphone,
                },
                {
                  label: "Sent",
                  value: analytics.marketing.sentOutreach,
                  Icon: ArrowUpRight,
                },
              ].map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="rounded-xl border border-[var(--line)] p-3"
                >
                  <Icon className="h-4 w-4 text-violet-300" />

                  <div className="mt-3 text-xl font-semibold">
                    {value.toLocaleString("en-IN")}
                  </div>

                  <div className="mt-1 text-[11px] text-[var(--muted)]">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section
            title="Operations"
            description="Projects, workflows, and activity."
          >
            <div className="space-y-3">
              {[
                {
                  label: "Projects",
                  value: analytics.operations.projects,
                  Icon: BriefcaseBusiness,
                },
                {
                  label: "Workflow runs",
                  value: analytics.operations.workflowRuns,
                  Icon: Workflow,
                },
                {
                  label: "Successful runs",
                  value: analytics.operations.successfulWorkflowRuns,
                  Icon: CheckCircle2,
                },
                {
                  label: "Activities",
                  value: analytics.operations.activities,
                  Icon: Activity,
                },
              ].map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-xl border border-[var(--line)] p-3"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-violet-300" />
                    <span className="text-xs">{label}</span>
                  </div>

                  <span className="text-sm font-semibold">
                    {value.toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </Section>

          <Section
            title="Lead status"
            description="Current distribution across your lead pipeline."
          >
            <div className="space-y-3">
              {analytics.distributions.leadsByStatus.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">
                  No lead data yet.
                </p>
              ) : (
                analytics.distributions.leadsByStatus.map((item) => (
                  <div key={item.status}>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span>{item.status}</span>
                      <span>{item.count}</span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{
                          width: `${(item.count / maxLeadStatus) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </Section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Section
            title="Content by channel"
            description="Where your content activity is concentrated."
          >
            {analytics.distributions.contentByChannel.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">
                No content data yet.
              </p>
            ) : (
              <div className="space-y-4">
                {analytics.distributions.contentByChannel.map((item) => (
                  <div key={item.channel}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span>{item.channel}</span>
                      <span>{item.count}</span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{
                          width: `${(item.count / maxContentChannel) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Section
            title="Recent activity"
            description="Latest events across the workspace."
          >
            {analytics.recentActivity.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">
                No activity recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {analytics.recentActivity.slice(0, 6).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex gap-3 rounded-xl border border-[var(--line)] p-3"
                  >
                    <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-violet-500/10 text-violet-300">
                      <Activity className="h-3.5 w-3.5" />
                    </div>

                    <div className="min-w-0">
                      <div className="text-sm font-medium">
                        {activity.title}
                      </div>

                      {activity.description ? (
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {activity.description}
                        </p>
                      ) : null}

                      <div className="mt-1 text-[10px] text-[var(--muted)]">
                        {new Date(activity.created_at).toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  FolderKanban,
  Mail,
  Phone,
  Activity,
} from "lucide-react";

import { Sidebar } from "@/components/layout/sidebar";
import { getClientWorkspace } from "@/lib/data/client-workspace";

type ClientPageProps = {
  params: Promise<{ id: string }>;
};

function statusClass(status: string) {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "INACTIVE":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    case "ARCHIVED":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    default:
      return "border-[var(--line)] text-[var(--muted)]";
  }
}

export default async function ClientPage({ params }: ClientPageProps) {
  const { id } = await params;
  const workspace = await getClientWorkspace(id);

  if (!workspace) {
    notFound();
  }

  const {
    client,
    requirements,
    projects,
    proposals,
    payments,
    activities,
  } = workspace;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <Link
            href="/clients"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Clients
          </Link>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold">
                {client.name}
              </h1>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Client workspace
              </p>
            </div>

            <span
              className={`w-fit rounded-full border px-3 py-1.5 text-xs font-medium ${statusClass(
                client.status,
              )}`}
            >
              {client.status}
            </span>
          </div>
        </header>

        <div className="space-y-6 p-4 md:p-7">
          <section className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <Mail className="h-4 w-4" />
                Email
              </div>
              <div className="mt-2 truncate text-sm">
                {client.email || "—"}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <Phone className="h-4 w-4" />
                Phone
              </div>
              <div className="mt-2 text-sm">
                {client.phone || "—"}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <BriefcaseBusiness className="h-4 w-4" />
                Client since
              </div>
              <div className="mt-2 text-sm">
                {new Date(client.created_at).toLocaleDateString("en-IN")}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--line)] p-5">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-blue-400" />
              <h2 className="font-medium">Requirements</h2>
            </div>

            {requirements.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">
                No requirements linked to this client.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {requirements.map((requirement) => (
                  <div
                    key={requirement.id}
                    className="rounded-lg bg-black/5 p-4 dark:bg-white/5"
                  >
                    <div className="text-xs text-[var(--muted)]">
                      Business goal
                    </div>
                    <div className="mt-1 text-sm">
                      {requirement.business_goal || "—"}
                    </div>

                    <div className="mt-3 text-xs text-[var(--muted)]">
                      Desired outcome
                    </div>
                    <div className="mt-1 text-sm">
                      {requirement.desired_outcome || "—"}
                    </div>

                    <div className="mt-3 text-xs text-[var(--muted)]">
                      Services
                    </div>
                    <div className="mt-1 text-sm">
                      {requirement.services_required.length
                        ? requirement.services_required.join(", ")
                        : "—"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[var(--line)] p-5">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-violet-400" />
              <h2 className="font-medium">Projects</h2>
            </div>

            {projects.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-[var(--line)] p-6 text-center">
                <p className="text-sm font-medium">No projects yet</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Projects created for this client will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="rounded-lg border border-[var(--line)] p-4"
                  >
                    <div className="font-medium">{project.name}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">
                      {project.status}
                    </div>

                    {project.due_date ? (
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-[var(--muted)]">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Due{" "}
                        {new Date(project.due_date).toLocaleDateString(
                          "en-IN",
                        )}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--line)] p-5">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-orange-400" />
                <h2 className="font-medium">Proposals</h2>
              </div>

              {proposals.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  No proposals linked to this client.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {proposals.map((proposal) => (
                    <div
                      key={proposal.id}
                      className="rounded-lg border border-[var(--line)] p-4"
                    >
                      <div className="font-medium">{proposal.title}</div>
                      <div className="mt-1 text-xs text-[var(--muted)]">
                        {proposal.status}
                      </div>
                      <div className="mt-2 text-sm font-semibold">
                        ₹{proposal.pricing.toLocaleString("en-IN")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] p-5">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-emerald-400" />
                <h2 className="font-medium">Payments</h2>
              </div>

              {payments.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  No payments recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="rounded-lg border border-[var(--line)] p-4"
                    >
                      <div className="text-sm font-semibold">
                        ₹{Number(payment.amount).toLocaleString("en-IN")}
                      </div>
                      <div className="mt-1 text-xs text-[var(--muted)]">
                        {payment.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-[var(--line)] p-5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-violet-400" />
              <h2 className="font-medium">Activity</h2>
            </div>

            {activities.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">
                No activity recorded yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex gap-3 rounded-lg border border-[var(--line)] p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />

                    <div className="min-w-0">
                      <div className="text-sm font-medium">
                        {activity.title}
                      </div>

                      {activity.description ? (
                        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                          {activity.description}
                        </p>
                      ) : null}

                      <time className="mt-2 block text-[10px] text-[var(--muted)]">
                        {new Date(activity.created_at).toLocaleString("en-IN")}
                      </time>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {client.notes ? (
            <section className="rounded-xl border border-[var(--line)] p-5">
              <h2 className="font-medium">Notes</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--muted)]">
                {client.notes}
              </p>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}

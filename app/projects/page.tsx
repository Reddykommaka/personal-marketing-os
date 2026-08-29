import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FolderKanban,
  IndianRupee,
} from "lucide-react";

import { Sidebar } from "@/components/layout/sidebar";
import { getProjects } from "@/lib/data/projects";

function statusClass(status: string) {
  switch (status) {
    case "COMPLETED":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "ON_HOLD":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    default:
      return "border-violet-500/30 bg-violet-500/10 text-violet-300";
  }
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  const totalBudget = projects.reduce(
    (sum, project) => sum + Number(project.budget || 0),
    0,
  );

  const completed = projects.filter(
    (project) => project.status === "COMPLETED",
  ).length;

  const active = projects.filter(
    (project) =>
      project.status !== "COMPLETED" &&
      project.status !== "ON_HOLD",
  ).length;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <h1 className="text-xl font-semibold">Projects</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Manage delivery projects, budgets and tasks.
          </p>
        </header>

        <div className="space-y-6 p-4 md:p-7">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <FolderKanban className="h-4 w-4" />
                Total Projects
              </div>
              <div className="mt-2 text-2xl font-semibold">
                {projects.length}
              </div>
            </div>

            <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
              <div className="text-xs text-[var(--muted)]">
                Active
              </div>
              <div className="mt-2 text-2xl font-semibold">
                {active}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div className="text-xs text-[var(--muted)]">
                Completed
              </div>
              <div className="mt-2 text-2xl font-semibold">
                {completed}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <IndianRupee className="h-4 w-4" />
                Total Budget
              </div>
              <div className="mt-2 text-2xl font-semibold">
                ₹{totalBudget.toLocaleString("en-IN")}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--line)]">
            <div className="border-b border-[var(--line)] p-5">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-violet-400" />
                <h2 className="font-medium">
                  Project Workspace
                </h2>
              </div>

              <p className="mt-1 text-sm text-[var(--muted)]">
                All client delivery projects.
              </p>
            </div>

            {projects.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium">
                  No projects yet
                </p>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  Create projects from a client workspace.
                </p>

                <Link
                  href="/clients"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  View Clients
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="flex flex-col gap-3 p-5 transition hover:bg-black/5 dark:hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {project.name}
                      </div>

                      {project.description ? (
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--muted)]">
                          {project.description}
                        </p>
                      ) : null}

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClass(
                            project.status,
                          )}`}
                        >
                          {project.status}
                        </span>

                        <span>
                          ₹{Number(project.budget).toLocaleString("en-IN")}
                        </span>

                        {project.due_date ? (
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {new Date(
                              project.due_date,
                            ).toLocaleDateString("en-IN")}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  FolderKanban,
} from "lucide-react";

import { Sidebar } from "@/components/layout/sidebar";
import { ProjectWorkspace } from "@/components/projects/project-workspace";
import {
  getProjectById,
  getProjectTasks,
} from "@/lib/data/projects";

type ProjectPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectPage({
  params,
}: ProjectPageProps) {
  const { id } = await params;

  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const tasks = await getProjectTasks(id);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="border-b border-[var(--line)] px-4 py-4 md:px-7">
          <Link
            href={`/clients/${project.client_id}`}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Client
          </Link>

          <div className="mt-3 flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-violet-400" />

            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold">
                {project.name}
              </h1>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Project workspace
              </p>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-7">
          <ProjectWorkspace
            project={project}
            initialTasks={tasks}
          />
        </div>
      </main>
    </div>
  );
}

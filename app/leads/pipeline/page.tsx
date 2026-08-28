import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CircleDollarSign,
  Target,
  Trophy,
} from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { PipelineBoard } from "@/components/leads/pipeline-board";
import { getPipeline } from "@/lib/data/pipeline";

function currency(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default async function PipelinePage() {
  const { opportunities, metrics } = await getPipeline();

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center border-b border-[var(--line)] px-4 py-3 md:px-7">
          <div>
            <Link
              href="/leads"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Leads
            </Link>

            <h1 className="mt-2 text-xl font-semibold">
              Sales Pipeline
            </h1>

            <p className="text-xs text-[var(--muted)]">
              Track active opportunities from discovery to negotiation.
            </p>
          </div>
        </header>

        <div className="space-y-6 p-4 md:p-7">
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <CircleDollarSign className="h-4 w-4" />
                Open Pipeline
              </div>

              <div className="mt-2 text-xl font-semibold">
                {currency(metrics.openValue)}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <Target className="h-4 w-4" />
                Weighted Pipeline
              </div>

              <div className="mt-2 text-xl font-semibold">
                {currency(metrics.weightedValue)}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <BriefcaseBusiness className="h-4 w-4" />
                Open Opportunities
              </div>

              <div className="mt-2 text-xl font-semibold">
                {metrics.openCount}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <Trophy className="h-4 w-4" />
                Won Revenue
              </div>

              <div className="mt-2 text-xl font-semibold">
                {currency(metrics.wonValue)}
              </div>
            </div>
          </section>

          <PipelineBoard initialOpportunities={opportunities} />
        </div>
      </main>
    </div>
  );
}

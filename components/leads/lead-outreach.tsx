"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";
import {
  approveOutreachAction,
  generateOutreachAction,
  markOutreachSentAction,
} from "@/app/leads/outreach-actions";
import type { Database } from "@/lib/supabase/database.types";

type Lead = Database["public"]["Tables"]["leads"]["Row"];

type OutreachDraft = {
  id: string;
  channel: string;
  message_type: string;
  subject: string | null;
  body: string;
  approved: boolean;
  sent_at: string | null;
  created_at: string;
};

type LeadOutreachProps = {
  lead: Lead;
  initialDrafts: OutreachDraft[];
  recommendedChannel: string | null;
};

function channelLabel(channel: string) {
  switch (channel) {
    case "EMAIL":
      return "Email";
    case "WHATSAPP":
      return "WhatsApp";
    case "LINKEDIN":
      return "LinkedIn";
    default:
      return channel;
  }
}

function channelIcon(channel: string) {
  switch (channel) {
    case "EMAIL":
      return <Mail className="h-4 w-4" />;
    case "WHATSAPP":
      return <MessageCircle className="h-4 w-4" />;
    default:
      return <Send className="h-4 w-4" />;
  }
}

export function LeadOutreach({
  lead,
  initialDrafts,
  recommendedChannel,
}: LeadOutreachProps) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [recommended, setRecommended] = useState(recommendedChannel);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function generate() {
    setError("");

    startTransition(async () => {
      try {
        const result = await generateOutreachAction(lead);

        setDrafts(result.drafts);
        setRecommended(result.recommended_channel);
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to generate outreach.",
        );
      }
    });
  }

  async function copyDraft(draft: OutreachDraft) {
    try {
      const text = draft.subject
        ? `Subject: ${draft.subject}\n\n${draft.body}`
        : draft.body;

      await navigator.clipboard.writeText(text);
      setCopiedId(draft.id);

      window.setTimeout(() => {
        setCopiedId(null);
      }, 1500);
    } catch {
      setError("Unable to copy this draft.");
    }
  }

  function approveDraft(draft: OutreachDraft) {
    setError("");

    startTransition(async () => {
      try {
        const updated = await approveOutreachAction(draft.id);

        setDrafts((current) =>
          current.map((item) =>
            item.id === updated.id
              ? {
                  ...item,
                  approved: updated.approved,
                  sent_at: updated.sent_at,
                }
              : item,
          ),
        );
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to approve outreach.",
        );
      }
    });
  }

  function markSent(draft: OutreachDraft) {
    setError("");

    startTransition(async () => {
      try {
        const updated = await markOutreachSentAction(draft.id);

        setDrafts((current) =>
          current.map((item) =>
            item.id === updated.id
              ? {
                  ...item,
                  approved: updated.approved,
                  sent_at: updated.sent_at,
                }
              : item,
          ),
        );
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to mark outreach as sent.",
        );
      }
    });
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Outreach</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Personalized outreach drafts based on lead intelligence.
          </p>
        </div>

        <button
          type="button"
          onClick={generate}
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          {isPending ? "Generating..." : "Generate Outreach"}
        </button>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {recommended ? (
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-violet-300">
            <CheckCircle2 className="h-4 w-4" />
            Recommended channel
          </div>

          <div className="mt-2 text-lg font-semibold">
            {channelLabel(recommended)}
          </div>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Based on the prospect's available contact information.
          </p>
        </div>
      ) : null}

      {drafts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center">
          <Send className="mx-auto h-8 w-8 text-[var(--muted)]" />

          <p className="mt-3 text-sm font-medium">
            No outreach drafts yet.
          </p>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Analyze the lead first, then generate personalized outreach.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {drafts.map((draft) => (
            <article
              key={draft.id}
              className="rounded-xl border border-[var(--line)] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    {channelIcon(draft.channel)}

                    <h4 className="font-medium">
                      {channelLabel(draft.channel)}
                    </h4>
                  </div>

                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {draft.message_type === "FOLLOW_UP"
                      ? "Follow-up draft"
                      : "Initial outreach draft"}
                  </div>
                </div>

                <span
                  className={
                    draft.sent_at
                      ? "rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300"
                      : draft.approved
                        ? "rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-medium text-cyan-300"
                        : "rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium text-amber-300"
                  }
                >
                  {draft.sent_at
                    ? "Sent"
                    : draft.approved
                      ? "Approved"
                      : "Draft"}
                </span>
              </div>

              {draft.subject ? (
                <div className="mt-4 rounded-lg bg-black/5 p-3 dark:bg-white/5">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-[var(--muted)]">
                    Subject
                  </div>

                  <div className="mt-1 text-sm font-medium">
                    {draft.subject}
                  </div>
                </div>
              ) : null}

              <div className="mt-4 whitespace-pre-wrap rounded-lg bg-black/5 p-4 text-sm leading-6 text-[var(--muted)] dark:bg-white/5">
                {draft.body}
              </div>

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => copyDraft(draft)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-medium transition hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {copiedId === draft.id ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>

                {!draft.approved && !draft.sent_at ? (
                  <button
                    type="button"
                    onClick={() => approveDraft(draft)}
                    disabled={isPending}
                    className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                ) : null}

                {draft.approved && !draft.sent_at ? (
                  <button
                    type="button"
                    onClick={() => markSent(draft)}
                    disabled={isPending}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Mark as Sent
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

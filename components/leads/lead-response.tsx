"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, MessageSquare, Send } from "lucide-react";
import { recordLeadResponseAction } from "@/app/leads/outreach-actions";

type LeadResponseProps = {
  leadId: string;
};

const channels = [
  { value: "EMAIL", label: "Email" },
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "LINKEDIN", label: "LinkedIn" },
  { value: "PHONE", label: "Phone" },
];

export function LeadResponse({ leadId }: LeadResponseProps) {
  const [channel, setChannel] = useState("EMAIL");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit() {
    setError("");
    setMessage("");

    if (!content.trim()) {
      setError("Enter the prospect's response first.");
      return;
    }

    startTransition(async () => {
      try {
        await recordLeadResponseAction({
          leadId,
          channel,
          content,
        });

        setContent("");
        setMessage("Response recorded and lead moved to RESPONDED.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to record response.",
        );
      }
    });
  }

  return (
    <section className="rounded-xl border border-[var(--line)] p-5">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-cyan-400" />
        <h3 className="font-medium">Response Capture</h3>
      </div>

      <p className="mt-1 text-sm text-[var(--muted)]">
        Record a prospect response received outside the app.
      </p>

      {error ? (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-[180px_1fr]">
        <div>
          <label
            htmlFor="response-channel"
            className="text-xs font-medium text-[var(--muted)]"
          >
            Channel
          </label>

          <select
            id="response-channel"
            value={channel}
            onChange={(event) => setChannel(event.target.value)}
            disabled={isPending}
            className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            {channels.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="lead-response"
            className="text-xs font-medium text-[var(--muted)]"
          >
            Response
          </label>

          <textarea
            id="lead-response"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            disabled={isPending}
            rows={4}
            placeholder="Paste or summarize the prospect's response..."
            className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none placeholder:text-[var(--muted)] focus:border-violet-500"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={submit}
          disabled={isPending || !content.trim()}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {isPending ? "Recording..." : "Record Response"}
        </button>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState, useTransition } from "react";
import {
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Plus,
  Send,
} from "lucide-react";

import {
  createOutreachMessageAction,
  updateOutreachMessageAction,
} from "@/app/outreach/outreach-actions";
import type { Database } from "@/lib/supabase/database.types";

type Message = Database["public"]["Tables"]["messages"]["Row"];

type Lead = {
  id: string;
  name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
};

type OutreachWorkspaceProps = {
  initialMessages: Message[];
  leads: Lead[];
};

const channels = ["EMAIL", "WHATSAPP"] as const;

const messageTypes = [
  "INITIAL_OUTREACH",
  "FOLLOW_UP",
  "REACTIVATION",
  "CUSTOM",
] as const;

function channelLabel(channel: string) {
  switch (channel.toUpperCase()) {
    case "EMAIL":
      return "Email";
    case "WHATSAPP":
      return "WhatsApp";
    default:
      return channel;
  }
}

function channelIcon(channel: string) {
  switch (channel.toUpperCase()) {
    case "EMAIL":
      return <Mail className="h-4 w-4" />;
    case "WHATSAPP":
      return <MessageCircle className="h-4 w-4" />;
    default:
      return <Send className="h-4 w-4" />;
  }
}

function statusLabel(message: Message) {
  if (message.sent_at) return "Sent";
  if (message.approved) return "Approved";
  return "Draft";
}

function statusClass(message: Message) {
  if (message.sent_at) {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  }

  if (message.approved) {
    return "border-cyan-500/30 bg-cyan-500/10 text-cyan-300";
  }

  return "border-amber-500/30 bg-amber-500/10 text-amber-300";
}

export function OutreachWorkspace({
  initialMessages,
  leads,
}: OutreachWorkspaceProps) {
  const [messages, setMessages] = useState(initialMessages);

  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showCreate, setShowCreate] = useState(false);
  const [leadId, setLeadId] = useState("");
  const [channel, setChannel] =
    useState<(typeof channels)[number]>("EMAIL");
  const [messageType, setMessageType] =
    useState<(typeof messageTypes)[number]>("INITIAL_OUTREACH");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const stats = useMemo(
    () => ({
      total: messages.length,
      drafts: messages.filter(
        (item) => !item.approved && !item.sent_at,
      ).length,
      approved: messages.filter(
        (item) => item.approved && !item.sent_at,
      ).length,
      sent: messages.filter((item) => Boolean(item.sent_at)).length,
    }),
    [messages],
  );

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesSearch =
        !query ||
        item.body.toLowerCase().includes(query) ||
        item.subject?.toLowerCase().includes(query) ||
        item.channel.toLowerCase().includes(query) ||
        item.message_type.toLowerCase().includes(query);

      const matchesChannel =
        channelFilter === "ALL" ||
        item.channel.toUpperCase() === channelFilter;

      const status =
        item.sent_at
          ? "SENT"
          : item.approved
            ? "APPROVED"
            : "DRAFT";

      const matchesStatus =
        statusFilter === "ALL" || status === statusFilter;

      return matchesSearch && matchesChannel && matchesStatus;
    });
  }, [messages, search, channelFilter, statusFilter]);

  function resetForm() {
    setLeadId("");
    setChannel("EMAIL");
    setMessageType("INITIAL_OUTREACH");
    setSubject("");
    setBody("");
  }

  function createMessage() {
    setError("");
    setMessage("");

    if (!leadId) {
      setError("Select a lead.");
      return;
    }

    if (!body.trim()) {
      setError("Enter a message.");
      return;
    }

    startTransition(async () => {
      try {
        const created = await createOutreachMessageAction({
          lead_id: leadId,
          channel,
          message_type: messageType,
          subject: subject.trim() || null,
          body: body.trim(),
          personalization_data: {},
          approved: false,
          sent_at: null,
        });

        setMessages((current) => [created, ...current]);
        resetForm();
        setShowCreate(false);
        setMessage("Outreach message created.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to create outreach message.",
        );
      }
    });
  }

  function updateMessage(
    id: string,
    input: Parameters<typeof updateOutreachMessageAction>[1],
    successMessage: string,
  ) {
    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const updated = await updateOutreachMessageAction(id, input);

        setMessages((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );

        setMessage(successMessage);
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update outreach message.",
        );
      }
    });
  }

  function approve(item: Message) {
    updateMessage(
      item.id,
      { approved: true },
      "Message approved.",
    );
  }

  function markSent(item: Message) {
    if (!item.approved) {
      setError("Approve the message before marking it as sent.");
      return;
    }

    updateMessage(
      item.id,
      { sent_at: new Date().toISOString() },
      "Message marked as sent.",
    );
  }

  async function copyMessage(item: Message) {
    try {
      const text = item.subject
        ? `Subject: ${item.subject}\n\n${item.body}`
        : item.body;

      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);

      window.setTimeout(() => {
        setCopiedId(null);
      }, 1500);
    } catch {
      setError("Unable to copy message.");
    }
  }

  function leadName(id: string | null) {
    if (!id) return "No lead linked";

    const lead = leads.find((item) => item.id === id);

    if (!lead) return "Unknown lead";

    return lead.company_name
      ? `${lead.company_name} — ${lead.name}`
      : lead.name;
  }

  return (
    <section className="rounded-xl border border-[var(--line)]">
      <div className="border-b border-[var(--line)] p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4 text-violet-400" />
              <h2 className="font-medium">Outreach Workspace</h2>
            </div>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Create, approve, copy, and track personalized outreach.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowCreate((value) => !value);
              setError("");
              setMessage("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Compose Outreach
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-[var(--line)] p-3">
            <div className="text-xs text-[var(--muted)]">Total</div>
            <div className="mt-1 text-xl font-semibold">
              {stats.total}
            </div>
          </div>

          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
            <div className="text-xs text-[var(--muted)]">Drafts</div>
            <div className="mt-1 text-xl font-semibold">
              {stats.drafts}
            </div>
          </div>

          <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-3">
            <div className="text-xs text-[var(--muted)]">Approved</div>
            <div className="mt-1 text-xl font-semibold">
              {stats.approved}
            </div>
          </div>

          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
            <div className="text-xs text-[var(--muted)]">Sent</div>
            <div className="mt-1 text-xl font-semibold">
              {stats.sent}
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="mx-5 mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="mx-5 mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {message}
        </div>
      ) : null}

      {showCreate ? (
        <div className="m-5 rounded-xl border border-[var(--line)] p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Lead
              </label>

              <select
                value={leadId}
                onChange={(event) => setLeadId(event.target.value)}
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="">Select lead</option>

                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.company_name || lead.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Channel
              </label>

              <select
                value={channel}
                onChange={(event) =>
                  setChannel(
                    event.target.value as (typeof channels)[number],
                  )
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                {channels.map((item) => (
                  <option key={item} value={item}>
                    {channelLabel(item)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Message type
              </label>

              <select
                value={messageType}
                onChange={(event) =>
                  setMessageType(
                    event.target.value as (typeof messageTypes)[number],
                  )
                }
                disabled={isPending}
                className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                {messageTypes.map((item) => (
                  <option key={item} value={item}>
                    {item.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            {channel === "EMAIL" ? (
              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Subject
                </label>

                <input
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  disabled={isPending}
                  placeholder="Quick idea for your business"
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>
            ) : null}

            <div className="md:col-span-2">
              <label className="text-xs font-medium text-[var(--muted)]">
                Message
              </label>

              <textarea
                rows={7}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                disabled={isPending}
                placeholder="Write your personalized outreach..."
                className="mt-2 w-full resize-y rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm leading-6 outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowCreate(false);
              }}
              disabled={isPending}
              className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={createMessage}
              disabled={isPending}
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save Draft"}
            </button>
          </div>
        </div>
      ) : null}

      <div className="border-b border-[var(--line)] p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search outreach..."
            className="w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          />

          <select
            value={channelFilter}
            onChange={(event) => setChannelFilter(event.target.value)}
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            <option value="ALL">All channels</option>
            <option value="EMAIL">Email</option>
            <option value="WHATSAPP">WhatsApp</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="APPROVED">Approved</option>
            <option value="SENT">Sent</option>
          </select>
        </div>
      </div>

      <div className="p-5">
        {filteredMessages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--line)] p-10 text-center">
            <Send className="mx-auto h-8 w-8 text-[var(--muted)]" />

            <p className="mt-3 text-sm font-medium">
              No outreach messages found.
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Compose a message or adjust your filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {filteredMessages.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[var(--line)] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {channelIcon(item.channel)}

                      <h3 className="font-medium">
                        {channelLabel(item.channel)}
                      </h3>
                    </div>

                    <p className="mt-1 truncate text-xs text-[var(--muted)]">
                      {leadName(item.lead_id)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClass(item)}`}
                  >
                    {statusLabel(item)}
                  </span>
                </div>

                {item.subject ? (
                  <div className="mt-4 rounded-lg bg-black/5 p-3 dark:bg-white/5">
                    <div className="text-[10px] font-medium uppercase tracking-wide text-[var(--muted)]">
                      Subject
                    </div>

                    <div className="mt-1 text-sm font-medium">
                      {item.subject}
                    </div>
                  </div>
                ) : null}

                <div className="mt-4 whitespace-pre-wrap rounded-lg bg-black/5 p-4 text-sm leading-6 text-[var(--muted)] dark:bg-white/5">
                  {item.body}
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => copyMessage(item)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    {copiedId === item.id ? (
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

                  {!item.approved && !item.sent_at ? (
                    <button
                      type="button"
                      onClick={() => approve(item)}
                      disabled={isPending}
                      className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-300 hover:bg-cyan-500/15 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  ) : null}

                  {item.approved && !item.sent_at ? (
                    <button
                      type="button"
                      onClick={() => markSent(item)}
                      disabled={isPending}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Mark Sent
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

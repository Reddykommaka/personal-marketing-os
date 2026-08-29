"use client";

import { useMemo, useState, useTransition } from "react";
import {
  Archive,
  CalendarClock,
  CheckCircle2,
  FileText,
  Lightbulb,
  Plus,
  Send,
  Trash2,
} from "lucide-react";

import {
  createContentAction,
  deleteContentAction,
  updateContentAction,
} from "@/app/content/content-actions";
import type { Database } from "@/lib/supabase/database.types";

type ContentItem =
  Database["public"]["Tables"]["content_items"]["Row"];

type ContentListProps = {
  initialContent: ContentItem[];
};

const statuses = [
  "IDEA",
  "DRAFT",
  "REVIEW",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
] as const;

const contentTypes = [
  "Social Post",
  "Instagram Carousel",
  "LinkedIn Post",
  "Blog Post",
  "Email",
  "Video Script",
  "Ad Copy",
  "Newsletter",
  "Other",
];

const channels = [
  "Instagram",
  "LinkedIn",
  "Facebook",
  "X",
  "YouTube",
  "Email",
  "Website",
  "Other",
];

function statusClass(status: string) {
  switch (status) {
    case "PUBLISHED":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "SCHEDULED":
      return "border-blue-500/30 bg-blue-500/10 text-blue-300";
    case "REVIEW":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    case "DRAFT":
      return "border-violet-500/30 bg-violet-500/10 text-violet-300";
    case "IDEA":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    case "ARCHIVED":
      return "border-zinc-500/30 bg-zinc-500/10 text-zinc-400";
    default:
      return "border-[var(--line)] text-[var(--muted)]";
  }
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "PUBLISHED":
      return <CheckCircle2 className="h-3.5 w-3.5" />;
    case "SCHEDULED":
      return <CalendarClock className="h-3.5 w-3.5" />;
    case "ARCHIVED":
      return <Archive className="h-3.5 w-3.5" />;
    case "IDEA":
      return <Lightbulb className="h-3.5 w-3.5" />;
    default:
      return <FileText className="h-3.5 w-3.5" />;
  }
}

export function ContentList({
  initialContent,
}: ContentListProps) {
  const [items, setItems] = useState(initialContent);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [channelFilter, setChannelFilter] = useState("ALL");

  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState(contentTypes[0]);
  const [status, setStatus] =
    useState<(typeof statuses)[number]>("IDEA");
  const [content, setContent] = useState("");
  const [channel, setChannel] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [tags, setTags] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.content?.toLowerCase().includes(query) ||
        item.content_type.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      const matchesChannel =
        channelFilter === "ALL" ||
        (item.channel ?? "").toLowerCase() === channelFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesChannel;
    });
  }, [items, search, statusFilter, channelFilter]);

  const counts = useMemo(
    () => ({
      total: items.length,
      ideas: items.filter((item) => item.status === "IDEA").length,
      drafts: items.filter((item) => item.status === "DRAFT").length,
      review: items.filter((item) => item.status === "REVIEW").length,
      scheduled: items.filter((item) => item.status === "SCHEDULED").length,
      published: items.filter((item) => item.status === "PUBLISHED").length,
    }),
    [items],
  );

  function resetForm() {
    setTitle("");
    setContentType(contentTypes[0]);
    setStatus("IDEA");
    setContent("");
    setChannel("");
    setScheduledAt("");
    setTags("");
  }

  function create() {
    setError("");
    setMessage("");

    if (!title.trim()) {
      setError("Enter a content title.");
      return;
    }

    startTransition(async () => {
      try {
        const item = await createContentAction({
          title: title.trim(),
          content_type: contentType,
          status,
          content: content.trim() || null,
          channel: channel || null,
          scheduled_at: scheduledAt
            ? new Date(scheduledAt).toISOString()
            : null,
          published_at: null,
          tags: tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          metadata: {},
        });

        setItems((current) => [item, ...current]);
        resetForm();
        setShowCreate(false);
        setMessage("Content created.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to create content.",
        );
      }
    });
  }

  function changeStatus(
    item: ContentItem,
    nextStatus: (typeof statuses)[number],
  ) {
    if (item.status === nextStatus) return;

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const updated = await updateContentAction(item.id, {
          status: nextStatus,
        });

        setItems((current) =>
          current.map((entry) =>
            entry.id === updated.id ? updated : entry,
          ),
        );

        setMessage(`"${updated.title}" moved to ${updated.status}.`);
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to update content.",
        );
      }
    });
  }

  function remove(item: ContentItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        await deleteContentAction(item.id);

        setItems((current) =>
          current.filter((entry) => entry.id !== item.id),
        );

        setMessage("Content deleted.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to delete content.",
        );
      }
    });
  }

  return (
    <section className="rounded-xl border border-[var(--line)]">
      <div className="border-b border-[var(--line)] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-pink-400" />
              <h2 className="font-medium">Content Library</h2>
            </div>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Manage your content pipeline from idea to publication.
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
            New Content
          </button>
        </div>

        <div className="mt-5 grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {[
            ["Total", counts.total],
            ["Ideas", counts.ideas],
            ["Drafts", counts.drafts],
            ["Review", counts.review],
            ["Scheduled", counts.scheduled],
            ["Published", counts.published],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-[var(--line)] p-3"
            >
              <div className="text-[10px] text-[var(--muted)]">
                {label}
              </div>
              <div className="mt-1 text-xl font-semibold">
                {value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5">
        {error ? (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            {message}
          </div>
        ) : null}

        {showCreate ? (
          <div className="mb-5 rounded-xl border border-[var(--line)] p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  disabled={isPending}
                  placeholder="10 Ways to Get More Leads"
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Content type
                </label>
                <select
                  value={contentType}
                  onChange={(event) =>
                    setContentType(event.target.value)
                  }
                  disabled={isPending}
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                >
                  {contentTypes.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(
                      event.target.value as (typeof statuses)[number],
                    )
                  }
                  disabled={isPending}
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                >
                  {statuses.map((item) => (
                    <option key={item}>{item}</option>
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
                    setChannel(event.target.value)
                  }
                  disabled={isPending}
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                >
                  <option value="">No channel</option>
                  {channels.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Schedule
                </label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(event) =>
                    setScheduledAt(event.target.value)
                  }
                  disabled={isPending}
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--muted)]">
                  Tags
                </label>
                <input
                  value={tags}
                  onChange={(event) =>
                    setTags(event.target.value)
                  }
                  disabled={isPending}
                  placeholder="marketing, leads, growth"
                  className="mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-medium text-[var(--muted)]">
                  Content
                </label>
                <textarea
                  rows={8}
                  value={content}
                  onChange={(event) =>
                    setContent(event.target.value)
                  }
                  disabled={isPending}
                  placeholder="Write your content here..."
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
                className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={create}
                disabled={isPending}
                className="rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
              >
                {isPending ? "Creating..." : "Create Content"}
              </button>
            </div>
          </div>
        ) : null}

        <div className="mb-5 grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search content..."
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            <option value="ALL">All statuses</option>
            {statuses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            value={channelFilter}
            onChange={(event) =>
              setChannelFilter(event.target.value)
            }
            className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            <option value="ALL">All channels</option>
            {channels.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--line)] p-10 text-center">
            <FileText className="mx-auto h-8 w-8 text-[var(--muted)]" />
            <p className="mt-3 text-sm font-medium">
              {items.length === 0
                ? "No content yet"
                : "No matching content"}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {items.length === 0
                ? "Create your first piece of content to start your publishing pipeline."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="py-4 first:pt-0 last:pb-0"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold">
                        {item.title}
                      </h3>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium ${statusClass(
                          item.status,
                        )}`}
                      >
                        <StatusIcon status={item.status} />
                        {item.status}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--muted)]">
                      <span>{item.content_type}</span>
                      {item.channel ? (
                        <span>{item.channel}</span>
                      ) : null}
                      {item.scheduled_at ? (
                        <span>
                          Scheduled{" "}
                          {new Date(
                            item.scheduled_at,
                          ).toLocaleString("en-IN")}
                        </span>
                      ) : null}
                    </div>

                    {item.content ? (
                      <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-xs leading-5 text-[var(--muted)]">
                        {item.content}
                      </p>
                    ) : (
                      <p className="mt-3 text-xs italic text-[var(--muted)]">
                        No content body yet.
                      </p>
                    )}

                    {item.tags.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] text-[var(--muted)]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
                    <select
                      value={item.status}
                      onChange={(event) =>
                        changeStatus(
                          item,
                          event.target.value as (typeof statuses)[number],
                        )
                      }
                      disabled={isPending}
                      className="rounded-lg border border-[var(--line)] bg-transparent px-3 py-2 text-[10px] outline-none focus:border-violet-500"
                    >
                      {statuses.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => remove(item)}
                      disabled={isPending}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-[10px] text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

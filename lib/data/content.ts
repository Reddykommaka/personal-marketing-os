import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type ContentInsert =
  Database["public"]["Tables"]["content_items"]["Insert"];

type ContentUpdate =
  Database["public"]["Tables"]["content_items"]["Update"];

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in.");
  }

  return { supabase, user };
}

export async function getContentItems() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load content: ${error.message}`);
  }

  return data;
}

export async function getContentItemById(id: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load content: ${error.message}`);
  }

  return data;
}

export async function createContentItem(
  input: Omit<ContentInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  if (!input.title?.trim()) {
    throw new Error("Content title is required.");
  }

  if (!input.content_type?.trim()) {
    throw new Error("Content type is required.");
  }

  const { data, error } = await supabase
    .from("content_items")
    .insert({
      ...input,
      title: input.title.trim(),
      content_type: input.content_type.trim(),
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create content: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "CONTENT_CREATED",
    title: "Content created",
    description: `${data.title} was created.`,
    metadata: {
      content_id: data.id,
      status: data.status,
      content_type: data.content_type,
      channel: data.channel,
    },
  });

  return data;
}

export async function updateContentItem(
  id: string,
  input: Omit<ContentUpdate, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("content_items")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load content: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Content item not found.");
  }

  if (input.title !== undefined && !input.title.trim()) {
    throw new Error("Content title is required.");
  }

  if (
    input.content_type !== undefined &&
    !input.content_type.trim()
  ) {
    throw new Error("Content type is required.");
  }

  const nextStatus = input.status ?? existing.status;

  const update: ContentUpdate = {
    ...input,
    title: input.title?.trim(),
    content_type: input.content_type?.trim(),
  };

  if (nextStatus === "PUBLISHED" && !existing.published_at) {
    update.published_at = new Date().toISOString();
  }

  if (
    nextStatus !== "PUBLISHED" &&
    input.status !== undefined &&
    input.published_at === undefined
  ) {
    update.published_at = null;
  }

  const { data, error } = await supabase
    .from("content_items")
    .update(update)
    .eq("id", id)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update content: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "CONTENT_UPDATED",
    title: "Content updated",
    description: `${data.title} was updated.`,
    metadata: {
      content_id: data.id,
      status: data.status,
      previous_status: existing.status,
      content_type: data.content_type,
      channel: data.channel,
    },
  });

  return data;
}

export async function deleteContentItem(id: string) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("content_items")
    .select("id, title")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Failed to load content: ${existingError.message}`,
    );
  }

  if (!existing) {
    throw new Error("Content item not found.");
  }

  const { error } = await supabase
    .from("content_items")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) {
    throw new Error(`Failed to delete content: ${error.message}`);
  }

  await createActivity({
    lead_id: null,
    opportunity_id: null,
    type: "CONTENT_DELETED",
    title: "Content deleted",
    description: `${existing.title} was deleted.`,
    metadata: {
      content_id: existing.id,
    },
  });

  return existing;
}

export async function getContentStats() {
  const items = await getContentItems();

  return {
    total: items.length,
    ideas: items.filter((item) => item.status === "IDEA").length,
    drafts: items.filter((item) => item.status === "DRAFT").length,
    review: items.filter((item) => item.status === "REVIEW").length,
    scheduled: items.filter((item) => item.status === "SCHEDULED").length,
    published: items.filter((item) => item.status === "PUBLISHED").length,
    archived: items.filter((item) => item.status === "ARCHIVED").length,
  };
}

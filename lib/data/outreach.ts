import { createClient } from "@/lib/supabase/server";
import { createActivity } from "@/lib/data/activities";
import type { Database } from "@/lib/supabase/database.types";

type MessageInsert =
  Database["public"]["Tables"]["messages"]["Insert"];

type MessageUpdate =
  Database["public"]["Tables"]["messages"]["Update"];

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

export async function getOutreachMessages() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load outreach messages: ${error.message}`);
  }

  return data;
}

export async function getOutreachLeads() {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("leads")
    .select("id, name, company_name, email, phone")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load outreach leads: ${error.message}`);
  }

  return data;
}

export async function createOutreachMessage(
  input: Omit<MessageInsert, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  if (!input.channel.trim()) {
    throw new Error("Channel is required.");
  }

  if (!input.message_type.trim()) {
    throw new Error("Message type is required.");
  }

  if (!input.body.trim()) {
    throw new Error("Message body is required.");
  }

  if (input.lead_id) {
    const { data: lead, error } = await supabase
      .from("leads")
      .select("id")
      .eq("id", input.lead_id)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to verify lead: ${error.message}`);
    }

    if (!lead) {
      throw new Error("Lead not found.");
    }
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      ...input,
      owner_id: user.id,
      channel: input.channel.trim().toUpperCase(),
      message_type: input.message_type.trim().toUpperCase(),
      body: input.body.trim(),
      subject: input.subject?.trim() || null,
      approved: input.approved ?? false,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create outreach message: ${error.message}`);
  }

  await createActivity({
    lead_id: data.lead_id,
    opportunity_id: null,
    type: "OUTREACH_CREATED",
    title: "Outreach message created",
    description: `${data.channel} outreach message created.`,
    metadata: {
      message_id: data.id,
      channel: data.channel,
      message_type: data.message_type,
    },
  });

  return data;
}

export async function updateOutreachMessage(
  id: string,
  input: Omit<MessageUpdate, "owner_id">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data: existing, error: existingError } = await supabase
    .from("messages")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(`Failed to load message: ${existingError.message}`);
  }

  if (!existing) {
    throw new Error("Outreach message not found.");
  }

  const update: MessageUpdate = {
    ...input,
    subject:
      input.subject === undefined
        ? undefined
        : input.subject?.trim() || null,
    body: input.body?.trim(),
    channel: input.channel?.trim().toUpperCase(),
    message_type: input.message_type?.trim().toUpperCase(),
  };

  const { data, error } = await supabase
    .from("messages")
    .update(update)
    .eq("id", id)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update outreach message: ${error.message}`);
  }

  await createActivity({
    lead_id: data.lead_id,
    opportunity_id: null,
    type: "OUTREACH_UPDATED",
    title: "Outreach message updated",
    description: `${data.channel} outreach message updated.`,
    metadata: {
      message_id: data.id,
      previous_approved: existing.approved,
      approved: data.approved,
      sent_at: data.sent_at,
    },
  });

  return data;
}

export async function getOutreachStats() {
  const messages = await getOutreachMessages();

  return {
    total: messages.length,
    drafts: messages.filter(
      (message) => !message.approved && !message.sent_at,
    ).length,
    approved: messages.filter(
      (message) => message.approved && !message.sent_at,
    ).length,
    sent: messages.filter((message) => Boolean(message.sent_at)).length,
  };
}
